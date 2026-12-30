package com.localai.chat;
import java.io.*;
import java.net.*;
import java.security.*;
import java.util.*;
import javax.net.ssl.HttpsURLConnection;
/** A pinned, bounded download cache in application-private storage. Never accepts prompts. */
public final class ModelStore {
 static final String[] IDS={"HuggingFaceTB/SmolLM2-135M-Instruct","onnx-community/SmolLM2-360M-Instruct-ONNX"};
 static final String[] REV={"12fd25f77366fa6b3b4b768ec3050bf629380bac","fe7c7db4c8921c9e3fa1c65cfd296fb3b1b1a8f9"};
 static final String[] SHA={"ecc1a19eece6494e2963cf74f78ace35916e8d0b803168ddd41db00979f18e39","5ee6c8dc6791050d8779687a16c8167643a234e00ea41e06a92e05f88003dbb3"};
 static final long[] SIZES={137147981L,363115149L};
 static final Set<String> FILES=new HashSet<String>(Arrays.asList("config.json","generation_config.json","tokenizer.json","tokenizer_config.json","special_tokens_map.json","added_tokens.json","onnx/model_quantized.onnx"));
 final File root;
 public ModelStore(File root){this.root=root;}
 static String[] parse(String url,boolean remote){
  for(int i=0;i<IDS.length;i++){String prefix=IDS[i]+"/"+(remote?"resolve/"+REV[i]+"/":"");if(url.startsWith(prefix)){String name=url.substring(prefix.length());if(FILES.contains(name))return new String[]{Integer.toString(i),name};}}
  return null;
 }
 static boolean safeHost(URL url){String h=url.getHost().toLowerCase(Locale.ROOT);return "https".equals(url.getProtocol())&&url.getUserInfo()==null&&(url.getPort()==-1||url.getPort()==443)&&(h.equals("huggingface.co")||h.endsWith(".huggingface.co")||h.equals("hf.co")||h.endsWith(".hf.co"));}
 static String hex(byte[] b){StringBuilder s=new StringBuilder();for(byte x:b)s.append(String.format(Locale.ROOT,"%02x",x&255));return s.toString();}
 public synchronized File open(String path,boolean remote) throws IOException {
  String[] route=parse(path,remote);if(route==null)return null;
  int i=Integer.parseInt(route[0]);String name=route[1];boolean weights=name.endsWith(".onnx");
  File dir=new File(root,"model-"+i+"-"+REV[i]);if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException("Cannot create model cache");
  File out=new File(dir,name.replace('/','_'));long limit=weights?SIZES[i]:12L*1024*1024;
  if(out.isFile()&&out.length()>0&&(!weights||out.length()==SIZES[i]))return out;
  if(!remote)return null;
  File tmp=new File(dir,out.getName()+".part");tmp.delete();URL url=new URL("https://huggingface.co/"+IDS[i]+"/resolve/"+REV[i]+"/"+name);
  HttpsURLConnection connection=null;
  try{
   for(int redirect=0;redirect<8;redirect++){
    if(!safeHost(url))throw new IOException("Unapproved model download host");
    connection=(HttpsURLConnection)url.openConnection();connection.setConnectTimeout(20000);connection.setReadTimeout(45000);connection.setInstanceFollowRedirects(false);connection.setRequestProperty("Accept-Encoding","identity");
    int code=connection.getResponseCode();
    if(code>=300&&code<400){String dest=connection.getHeaderField("Location");connection.disconnect();connection=null;if(dest==null)throw new IOException("Invalid redirect");url=new URL(url,dest);continue;}
    if(code==404)return null;
    if(code!=200)throw new IOException("Model download HTTP "+code);
    long declared=connection.getContentLengthLong();if(declared>limit||(weights&&declared>=0&&declared!=limit))throw new IOException("Unexpected model size");
    MessageDigest digest=MessageDigest.getInstance("SHA-256");long total=0;
    try(InputStream in=connection.getInputStream();FileOutputStream to=new FileOutputStream(tmp)){byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1){total+=n;if(total>limit)throw new IOException("Model download too large");digest.update(b,0,n);to.write(b,0,n);}to.getFD().sync();}
    if(total==0||(declared>=0&&total!=declared)||(weights&&(total!=SIZES[i]||!SHA[i].equals(hex(digest.digest())))))throw new IOException("Model file integrity mismatch");
    if(!tmp.renameTo(out))throw new IOException("Could not save model");return out;
   }throw new IOException("Too many redirects");
  }catch(GeneralSecurityException e){throw new IOException(e);}finally{if(connection!=null)connection.disconnect();tmp.delete();}
 }
 public synchronized void clear(){remove(root);}
 private static void remove(File f){if(f.isDirectory()){File[] files=f.listFiles();if(files!=null)for(File child:files)remove(child);}f.delete();}
}
