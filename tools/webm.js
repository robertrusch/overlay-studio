// Copy VP9 packets with their alpha side data. Encode only the stereo track.
import {Input,BlobSource,WEBM,Output,BufferTarget,WebMOutputFormat,EncodedVideoPacketSource,
        EncodedPacketSink,AudioBufferSource} from 'mediabunny';

export async function webmWithSound(blob,mix,rate,signal){
  const input=new Input({source:new BlobSource(blob),formats:[WEBM]});
  const output=new Output({format:new WebMOutputFormat(),target:new BufferTarget()});
  try{
    const track=await input.getPrimaryVideoTrack();
    const decoderConfig=await track.getDecoderConfig();
    const video=new EncodedVideoPacketSource("vp9");
    const audio=new AudioBufferSource({codec:"opus",bitrate:160000});
    output.addVideoTrack(video,{frameRate:25});
    output.addAudioTrack(audio);
    await output.start();
    const buffer=new AudioBuffer({length:mix.left.length,sampleRate:rate,numberOfChannels:2});
    buffer.copyToChannel(mix.left,0);buffer.copyToChannel(mix.right,1);
    const copy=async()=>{
      for await(const packet of new EncodedPacketSink(track).packets()){
        signal.throwIfAborted();
        await video.add(packet,{decoderConfig});
      }
      video.close();
    };
    await Promise.all([copy(),audio.add(buffer).then(()=>audio.close())]);
    signal.throwIfAborted();
    await output.finalize();
    return new Blob([output.target.buffer],{type:'video/webm'});
  }catch(error){
    if(output.state==="started")await output.cancel().catch(()=>{});
    throw error;
  }finally{input.dispose()}
}
