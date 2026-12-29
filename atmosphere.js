import * as T from "three";
import { rand } from "./shapes";

// Reconstruct world rays from depth. Integrate the scattering only up to
// the visible surface and use the sun's shadow map to occlude the light.
export function atmosphere(renderer, sun, hdr) {
  const size = new T.Vector2();
  const target = new T.WebGLRenderTarget(1, 1, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  const random = rand(309);
  const noise = new T.DataTexture(
    Uint8Array.from({ length: 128 * 128 }, () => 255 * random()),
    128,
    128,
    T.RedFormat,
  );
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.minFilter = noise.magFilter = T.LinearFilter;
  noise.needsUpdate = true;
  const uniforms = {
    frame: { value: target.texture },
    zBuffer: { value: target.depthTexture },
    sunDepth: { value: null },
    sunMatrix: { value: sun.shadow.matrix },
    lightDir: { value: new T.Vector3() },
    eye: { value: new T.Vector3() },
    unproject: { value: new T.Matrix4() },
    mist: { value: noise },
    clock: { value: 0 },
    dusk: { value: 0 },
    steps: { value: 8 },
    amount: { value: 1 },
  };
  const grade = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 screen;
    void main(){screen=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    #include <packing>
    varying vec2 screen;
    uniform sampler2D frame,zBuffer,sunDepth,mist;
    uniform mat4 unproject,sunMatrix;
    uniform vec3 eye,lightDir;
    uniform float clock,dusk,amount;
    uniform int steps;
    float visibility(vec3 p){
      vec4 light=sunMatrix*vec4(p,1.);
      vec3 q=light.xyz/light.w;
      if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.)))) return 1.;
      return step(q.z-.0004,unpackRGBAToDepth(texture2D(sunDepth,q.xy)));
    }
    void main(){
      vec3 rgb=texture2D(frame,screen).rgb;
      float z=texture2D(zBuffer,screen).r;
      vec4 hit=unproject*vec4(screen*2.-1.,z*2.-1.,1.);
      vec3 ray=hit.xyz/hit.w-eye;
      vec3 dir=normalize(ray);
      float stride=min(length(ray),78.)/float(steps);
      float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      float depth=0., litMist=0.;
      for(int i=0;i<10;i++){
        if(i>=steps)break;
        vec3 p=eye+dir*((float(i)+jitter)*stride);
        float vapor=texture2D(mist,(p.xz+vec2(p.y,p.y*.5)+vec2(clock*.48,0.))*.0014).r;
        float density=(.00054+.004*exp(-max(p.y,0.)*.27))*(.48+vapor)*stride;
        depth+=density;
        litMist+=density*visibility(p);
      }
      float forwardScatter=pow(max(0.,dot(dir,lightDir)),8.);
      vec3 fog=mix(vec3(.56,.61,.71),vec3(.42,.29,.42),dusk);
      vec3 sunlight=mix(vec3(1.,.76,.48),vec3(1.,.33,.12),dusk);
      rgb=mix(rgb,fog,1.-exp(-depth*amount)) + sunlight*litMist*amount*(.31+forwardScatter*2.15);
      // Cool toe, warm mids, and a smooth shoulder to keep the sun and metal glints.
      float luminance=dot(rgb,vec3(.2126,.7152,.0722));
      rgb=mix(vec3(luminance),rgb,1.045);
      rgb*=mix(vec3(.94,1.,1.075),vec3(1.065,1.01,.97),smoothstep(.05,.72,luminance));
      rgb=max(vec3(0.),rgb*1.075-.013);
      vec3 over=max(rgb-.63,0.);
      rgb=min(rgb,vec3(.63))+.37*over/(.37+over);
      rgb*=1.-.24*dot(screen-.5,screen-.5);
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
    }`,
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute(
    "position",
    new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3),
  );
  const pass = new T.Mesh(geo, grade);
  pass.frustumCulled = false;
  const quadCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return (scene, camera, time, dusk, quality) => {
    renderer.getDrawingBufferSize(size);
    const samples = hdr && innerWidth >= 900 && quality >= 0.88 ? 2 : 0;
    if (target.samples !== samples) {
      target.dispose();
      target.samples = samples;
    }
    const scale = Math.min(
      1,
      Math.sqrt((quality < 0.88 ? 640000 : 1800000) / (size.x * size.y)),
    );
    target.setSize(
      Math.max(1, Math.round(size.x * scale)),
      Math.max(1, Math.round(size.y * scale)),
    );
    const previous = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(previous);
    uniforms.unproject.value.multiplyMatrices(
      camera.matrixWorld,
      camera.projectionMatrixInverse,
    );
    uniforms.eye.value.setFromMatrixPosition(camera.matrixWorld);
    uniforms.lightDir.value.copy(sun.position).normalize();
    uniforms.sunDepth.value = sun.shadow.map?.texture;
    uniforms.clock.value = time;
    uniforms.steps.value = quality < 0.88 ? 4 : 8;
    uniforms.amount.value =
      1 - 0.8 * T.MathUtils.smoothstep(camera.position.y, 12, 50);
    uniforms.dusk.value = dusk;
    renderer.render(pass, quadCamera);
  };
}
