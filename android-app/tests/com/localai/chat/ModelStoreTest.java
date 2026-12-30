package com.localai.chat;
import java.io.*;import java.net.*;import java.nio.file.*;
public class ModelStoreTest {
 static void check(boolean x){if(!x)throw new AssertionError();}
 public static void main(String[] args)throws Exception{
 File root=Files.createTempDirectory("local-model-test").toFile();ModelStore s=new ModelStore(root);String model=ModelStore.IDS[0];
 check(ModelStore.parse(model+"/resolve/"+ModelStore.REV[0]+"/onnx/model_quantized.onnx",true)!=null);
 check(ModelStore.parse(model+"/resolve/main/onnx/model_quantized.onnx",true)==null);
 check(ModelStore.parse(model+"/../private",false)==null);
 check(ModelStore.parse("other/model/tokenizer.json",false)==null);
 check(ModelStore.safeHost(new URL("https://huggingface.co/model")));
 check(ModelStore.safeHost(new URL("https://cas-bridge.xethub.hf.co/model")));
 check(!ModelStore.safeHost(new URL("https://huggingface.co.evil.example/model")));
 check(!ModelStore.safeHost(new URL("http://huggingface.co/model")));
 check(s.open(model+"/config.json",false)==null);
 File dir=new File(root,"model-0-"+ModelStore.REV[0]);dir.mkdirs();File f=new File(dir,"config.json");Files.write(f.toPath(),"{}".getBytes());
 check(s.open(model+"/config.json",false).equals(f));
 File bad=new File(dir,"onnx_model_quantized.onnx");Files.write(bad.toPath(),new byte[1]);check(s.open(model+"/onnx/model_quantized.onnx",false)==null);
 s.clear();check(!root.exists());System.out.println("12 model-store route, host, offline-cache and removal checks passed.");
 }
}
