#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>
#import <CommonCrypto/CommonKeyDerivation.h>
#import <LocalAuthentication/LocalAuthentication.h>
#import <UserNotifications/UserNotifications.h>

static NSString *path(void) {
 return [NSSearchPathForDirectoriesInDomains(NSApplicationSupportDirectory, NSUserDomainMask, YES).firstObject stringByAppendingPathComponent:@"cloud.plist"];
}
static NSDictionary *cloud(void) { return [NSDictionary dictionaryWithContentsOfFile:path()] ?: @{}; }
static BOOL save(NSString *url, NSString *state) {
 NSURL *dir=[NSURL fileURLWithPath:path().stringByDeletingLastPathComponent isDirectory:YES];
 [NSFileManager.defaultManager createDirectoryAtURL:dir withIntermediateDirectories:YES attributes:nil error:nil];
 [dir setResourceValue:@YES forKey:NSURLIsExcludedFromBackupKey error:nil];
 NSData *data=[NSPropertyListSerialization dataWithPropertyList:@{@"url":url,@"state":state} format:NSPropertyListBinaryFormat_v1_0 options:0 error:nil];
 return [data writeToFile:path() options:NSDataWritingAtomic|NSDataWritingFileProtectionComplete error:nil];
}
static BOOL valid(NSString *url) {
 return url && [url rangeOfString:@"^https://script[.]google[.]com/macros/s/[a-zA-Z0-9_-]{20,}/exec$" options:NSRegularExpressionSearch].length==url.length && url.length>0;
}
@interface App : UIResponder <UIApplicationDelegate, WKUIDelegate, WKNavigationDelegate, NSURLSessionTaskDelegate>
@property(strong,nonatomic) UIWindow *window;
@property(strong) WKWebView *web;
@property BOOL started;
@end
@implementation App
- (BOOL)application:(UIApplication*)app didFinishLaunchingWithOptions:(NSDictionary*)options {
 self.window=[[UIWindow alloc]initWithFrame:UIScreen.mainScreen.bounds];
 UIViewController *root=[UIViewController new];
 self.window.rootViewController=root;
 root.view.backgroundColor=[UIColor colorWithRed:1 green:.96 blue:.88 alpha:1];
 WKWebViewConfiguration *cfg=[WKWebViewConfiguration new];
 cfg.websiteDataStore=WKWebsiteDataStore.nonPersistentDataStore;
 NSString *source=[NSString stringWithContentsOfURL:[NSBundle.mainBundle URLForResource:@"phone" withExtension:@"js"] encoding:NSUTF8StringEncoding error:nil];
 [cfg.userContentController addUserScript:[[WKUserScript alloc]initWithSource:source injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
 self.web=[[WKWebView alloc]initWithFrame:CGRectZero configuration:cfg];
 self.web.UIDelegate=self;self.web.navigationDelegate=self;
 self.web.translatesAutoresizingMaskIntoConstraints=NO;
 [root.view addSubview:self.web];
 UILayoutGuide *g=root.view.safeAreaLayoutGuide;
 [NSLayoutConstraint activateConstraints:@[[self.web.topAnchor constraintEqualToAnchor:g.topAnchor],[self.web.bottomAnchor constraintEqualToAnchor:g.bottomAnchor],[self.web.leadingAnchor constraintEqualToAnchor:g.leadingAnchor],[self.web.trailingAnchor constraintEqualToAnchor:g.trailingAnchor]]];
 [self.window makeKeyAndVisible];
 NSURL *file=[NSBundle.mainBundle URLForResource:@"index" withExtension:@"html"];
 [self.web loadFileURL:file allowingReadAccessToURL:file.URLByDeletingLastPathComponent];
 return YES;
}
- (void)webView:(WKWebView*)w decidePolicyForNavigationAction:(WKNavigationAction*)a decisionHandler:(void (^)(WKNavigationActionPolicy))done {
 done(a.targetFrame.isMainFrame && a.request.URL.isFileURL && [a.request.URL.lastPathComponent isEqual:@"index.html"] ? WKNavigationActionPolicyAllow:WKNavigationActionPolicyCancel);
}
- (void)URLSession:(NSURLSession*)s task:(NSURLSessionTask*)t willPerformHTTPRedirection:(NSHTTPURLResponse*)resp newRequest:(NSURLRequest*)req completionHandler:(void (^)(NSURLRequest*))done {
 done([req.URL.scheme isEqual:@"https"] && [req.URL.host isEqual:@"script.googleusercontent.com"] && [req.HTTPMethod isEqual:@"GET"] ? req:nil);
}
- (void)request:(NSString*)body url:(NSString*)url {
 if(!valid(url)){[self.web evaluateJavaScript:@"receive(JSON.stringify({error:'Configura la URL de la nube',retry:true}))" completionHandler:nil];return;}
 NSMutableURLRequest *r=[NSMutableURLRequest requestWithURL:[NSURL URLWithString:url]];
 r.HTTPMethod=@"POST";r.timeoutInterval=50;r.HTTPBody=[body dataUsingEncoding:NSUTF8StringEncoding];
 [r setValue:@"application/json" forHTTPHeaderField:@"Content-Type"];
 NSURLSession *session=[NSURLSession sessionWithConfiguration:NSURLSessionConfiguration.ephemeralSessionConfiguration delegate:self delegateQueue:NSOperationQueue.mainQueue];
 [[session dataTaskWithRequest:r completionHandler:^(NSData *data,NSURLResponse *response,NSError *err){
  id value=data && !err?[NSJSONSerialization JSONObjectWithData:data options:0 error:nil]:nil;
  if(![value isKindOfClass:NSDictionary.class])value=@{@"error":@"No se pudo conectar. Comprueba la URL y la conexión.",@"retry":@YES};
  [self.web callAsyncJavaScript:@"receive(JSON.stringify(result))" arguments:@{@"result":value} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
 }] resume];
 [session finishTasksAndInvalidate];
}
- (void)dialog:(NSString*)msg input:(NSString*)input cancel:(BOOL)cancel reply:(void (^)(NSString*))reply {
 UIAlertController *alert=[UIAlertController alertControllerWithTitle:@"Finca Las Vegas" message:msg preferredStyle:UIAlertControllerStyleAlert];
 if(input)[alert addTextFieldWithConfigurationHandler:^(UITextField *t){t.text=input;}];
 if(cancel)[alert addAction:[UIAlertAction actionWithTitle:@"Cancelar" style:UIAlertActionStyleCancel handler:^(UIAlertAction *a){reply(nil);}]];
 __weak UIAlertController *weakAlert=alert;
 [alert addAction:[UIAlertAction actionWithTitle:@"Aceptar" style:UIAlertActionStyleDefault handler:^(UIAlertAction *a){reply(input?weakAlert.textFields.firstObject.text:@"1");}]];
 [self.window.rootViewController presentViewController:alert animated:YES completion:nil];
}
- (void)webView:(WKWebView*)w runJavaScriptAlertPanelWithMessage:(NSString*)m initiatedByFrame:(WKFrameInfo*)f completionHandler:(void (^)(void))done {
 [self dialog:m input:nil cancel:NO reply:^(NSString *s){done();}];
}
- (void)webView:(WKWebView*)w runJavaScriptConfirmPanelWithMessage:(NSString*)m initiatedByFrame:(WKFrameInfo*)f completionHandler:(void (^)(BOOL))done {
 [self dialog:m input:nil cancel:YES reply:^(NSString *s){done(s!=nil);}];
}
- (void)webView:(WKWebView*)w runJavaScriptTextInputPanelWithPrompt:(NSString*)m defaultText:(NSString*)input initiatedByFrame:(WKFrameInfo*)f completionHandler:(void (^)(NSString*))done {
 if(!f.isMainFrame||!f.request.URL.isFileURL){done(nil);return;}
 if(![m isEqual:@"__finca_ios__"]){[self dialog:m input:input?:@"" cancel:YES reply:done];return;}
 NSArray *args=[NSJSONSerialization JSONObjectWithData:[input dataUsingEncoding:NSUTF8StringEncoding] options:0 error:nil];
 NSString *op=args[0],*url=cloud()[@"url"]?:@"",*state=cloud()[@"state"]?:@"null";
 if([op isEqual:@"cache"]){done(state);return;}
 if([op isEqual:@"address"]){done(url);return;}
 if([op isEqual:@"store"]){done(save(url,args[1])?@"1":@"0");return;}
 if([op isEqual:@"configureUrl"]){done(valid(args[1])&&(!url.length||[url isEqual:args[1]])&&save(args[1],state)?@"1":@"0");return;}
 if([op isEqual:@"replaceAddress"]){
  if(!valid(args[1])){done(@"0");return;}
  LAContext *ctx=[LAContext new];
  [ctx evaluatePolicy:LAPolicyDeviceOwnerAuthentication localizedReason:@"Confirmar la nube de Finca Las Vegas" reply:^(BOOL ok,NSError *err){
   dispatch_async(dispatch_get_main_queue(),^{done(ok&&save(args[1],args[2])?@"1":@"0");});
  }];return;
 }
 if([op isEqual:@"hash"]){
  NSData *pass=[args[1] dataUsingEncoding:NSUTF8StringEncoding],*salt=[args[2] dataUsingEncoding:NSUTF8StringEncoding];unsigned char out[32];
  int code=CCKeyDerivationPBKDF(kCCPBKDF2,pass.bytes,pass.length,salt.bytes,salt.length,kCCPRFHmacAlgSHA256,180000,out,32);
  done(code==0?[[NSData dataWithBytes:out length:32] base64EncodedStringWithOptions:0]:nil);return;
 }
 if([op isEqual:@"call"]){done(@"1");dispatch_async(dispatch_get_main_queue(),^{[self request:args[1] url:url];});return;}
 if([op isEqual:@"intro"]){BOOL show=!self.started;self.started=YES;done(show?@"1":@"0");return;}
 if([op isEqual:@"print"]){
  UIPrintInteractionController *pc=UIPrintInteractionController.sharedPrintController;
  pc.printFormatter=w.viewPrintFormatter;[pc presentAnimated:YES completionHandler:nil];
 }
 if([op isEqual:@"enable"])[UNUserNotificationCenter.currentNotificationCenter requestAuthorizationWithOptions:UNAuthorizationOptionAlert|UNAuthorizationOptionSound completionHandler:^(BOOL yes,NSError *err){}];
 done(@"1");
}
@end
int main(int argc,char **argv){@autoreleasepool{return UIApplicationMain(argc,argv,nil,NSStringFromClass(App.class));}}
