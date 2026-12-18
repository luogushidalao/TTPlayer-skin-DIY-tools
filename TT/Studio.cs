using System;
using System.IO;
using System.Reflection;
using System.Diagnostics;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
[assembly:AssemblyTitle("拾音 PhotoMix")]
[assembly:AssemblyVersion("2.0.0.0")]
class Studio {
 static readonly string home=AppDomain.CurrentDomain.BaseDirectory;
 static readonly string profile=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"PhotoMix","2.0");
 static string lib;
 static string html;
 static bool test,received;
 [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
 [STAThread] static int Main(string[] args) {
  test=args.Length>0 && args[0]=="--check";
  SetProcessDPIAware();Application.EnableVisualStyles();
  using(var rd=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("ui")))html=rd.ReadToEnd();
  using(var fonts=new System.Drawing.Text.InstalledFontCollection()){
   var names=new System.Collections.Generic.List<string>();
   foreach(var family in fonts.Families){
    using(family)names.Add(family.Name);
   }
   var encoded=Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes(string.Join("\n",names)));
   html=html.Replace("/*LOCAL_FONTS*/","window.localFamilies=new TextDecoder().decode(Uint8Array.from(atob('"+encoded+"'),c=>c.charCodeAt(0))).split('\\n');");
  }
  Directory.CreateDirectory(profile);
  lib=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),@"Microsoft Office\root\Office16\ADDINS\Microsoft Power Query for Excel Integrated\bin");
  if(File.Exists(Path.Combine(home,"Microsoft.Web.WebView2.Core.dll")))lib=home;
  AppDomain.CurrentDomain.AssemblyResolve+=(s,e)=>{
    var n=new AssemblyName(e.Name).Name;
    if(n!="Microsoft.Web.WebView2.Core" && n!="Microsoft.Web.WebView2.WinForms")return null;
    return Assembly.LoadFrom(Path.Combine(lib,n+".dll"));};
  try{Run();}catch(Exception e){Fallback(e);}
  return Environment.ExitCode;
 }
 static void Fallback(Exception ex){
  if(test){File.WriteAllText(Path.Combine(home,"check.txt"),ex.ToString());Environment.ExitCode=1;return;}
  string file=Path.Combine(profile,"PhotoMix.html");File.WriteAllText(file,html);
  foreach(var root in new[]{Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles)}){
   var edge=Path.Combine(root,@"Microsoft\Edge\Application\msedge.exe");
   if(File.Exists(edge)){Process.Start(edge,"--app=\""+new Uri(file).AbsoluteUri+"\" --window-size=1400,920");return;}
  }
  Process.Start(file);
 }
 static void Run(){
  CoreWebView2Environment.SetLoaderDllFolderPath(lib);
  var form=new Form{Text="拾音   /   PhotoMix 2.0",Width=1440,Height=940,StartPosition=FormStartPosition.CenterScreen};
  var view=new WebView2{Dock=DockStyle.Fill,CreationProperties=new CoreWebView2CreationProperties{UserDataFolder=Path.Combine(profile,"WebView")}};
  form.Controls.Add(view);
  if(test){form.Opacity=0;form.ShowInTaskbar=false;}
  form.Shown+=async (s,e)=>{
   try{
    await view.EnsureCoreWebView2Async();
    var core=view.CoreWebView2;
    core.Settings.AreDefaultContextMenusEnabled=false;
    core.NavigationStarting+=(sender,n)=>{if(n.Uri!="about:blank" && !n.Uri.StartsWith("data:text/html"))n.Cancel=true;};
    core.NewWindowRequested+=(sender,n)=>n.Handled=true;
    core.WebMessageReceived+=(sender,msg)=>{
     var raw=msg.TryGetWebMessageAsString();
     if(test){File.WriteAllBytes(Path.Combine(home,"check.skn"),Convert.FromBase64String(raw));received=true;return;}
     form.BeginInvoke(new Action(async ()=>{
      try{
       using(var dlg=new SaveFileDialog{Title="导出千千静听皮肤",Filter="千千静听皮肤 (*.skn)|*.skn",DefaultExt="skn",FileName="PhotoMix20.skn",OverwritePrompt=true}){
        if(dlg.ShowDialog(form)!=DialogResult.OK)return;
        File.WriteAllBytes(dlg.FileName,Convert.FromBase64String(raw));
        await core.ExecuteScriptAsync("document.getElementById('msg').textContent='皮肤已保存。'");
       }
      }catch(Exception err){MessageBox.Show(form,err.Message,"保存失败");}
     }));
    };
    core.NavigateToString(html);
    if(test){
     for(int j=0;j<100;j++){await System.Threading.Tasks.Task.Delay(120);if(await core.ExecuteScriptAsync("!!window.ready")=="true")break;}
     await core.ExecuteScriptAsync("if(window.ready){verifyStudio().then(s=>window.checkResult=s).catch(e=>window.checkResult=String(e))}");
     for(int j=0;j<150;j++){if(await core.ExecuteScriptAsync("!!(window.checkResult||window.fault)")=="true")break;await System.Threading.Tasks.Task.Delay(100);}
     var status=await core.ExecuteScriptAsync("window.checkResult||window.fault||'Timeout'");
     await core.ExecuteScriptAsync("document.getElementById('savedesk').click()");
     for(int j=0;j<40&&!received;j++)await System.Threading.Tasks.Task.Delay(100);
     if(!received)status="Export failed "+status;
     File.WriteAllText(Path.Combine(home,"check.txt"),status);if(!received||!status.Contains("PASS"))Environment.ExitCode=2;form.Close();
    }
   }catch(Exception err){Fallback(err);form.Close();}
  };
  Application.Run(form);
 }
}
