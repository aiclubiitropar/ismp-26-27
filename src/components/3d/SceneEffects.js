import { EffectComposer, Bloom } from '@react-three/postprocessing';

export function SceneEffects() {
  return (
    <EffectComposer disableNormalPass>
      <Bloom 
        luminanceThreshold={1.5} // Only glow things with high emissive values
        mipmapBlur 
        intensity={2} 
      />
    </EffectComposer>
  );
}
