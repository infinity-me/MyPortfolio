import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { rand, tau } from "./shapes";
import { lake } from "./districts";
import { atmosphere } from "./atmosphere";

export function fireflies(root) {
  const random = rand(276),
    positions = [],
    seeds = [];
  for (let i = 0; i < 1650; i++) {
    const a = random() * tau,
      d = 4 + Math.sqrt(random()) * 62;
    positions.push(Math.cos(a) * d, 0.3 + random() ** 2 * 9, Math.sin(a) * d);
    seeds.push(random(), random(), random());
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("seed", new T.Float32BufferAttribute(seeds, 3));
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { clock: { value: 0 }, twilight: { value: 0 } },
    vertexShader: `attribute vec3 seed; uniform float clock,twilight; varying float light;
     void main(){
       float t=clock*(.29+seed.x*.6)+seed.z*80.;
       vec3 p=position+vec3(1.1*sin(t), .27*sin(t*1.7),.84*cos(t*.78));
       vec4 eye=modelViewMatrix*vec4(p,1.);
       light=(.35+.65*pow(.5+.5*sin(t*3.),3.))*(.56+twilight)*(1.-smoothstep(16.,46.,-eye.z));
       gl_PointSize=clamp((39.+seed.y*55.)/max(1.,-eye.z),1.,13.);
       gl_Position=projectionMatrix*eye;
     }`,
    fragmentShader: `varying float light;
     void main(){
       float r=length(gl_PointCoord-.5);
       gl_FragColor=vec4(1.,.66,.21,light*(.8*exp(-r*r*99.)+.32*exp(-r*r*19.)));
       #include <colorspace_fragment>
     }`,
  });
  const points = new T.Points(geo, mat);
  points.name = "Pollen and fireflies";
  points.raycast = () => {};
  root.add(points);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  return (t, dusk, altitude) => {
    points.visible = altitude < 1.48;
    mat.uniforms.clock.value = reduce.matches ? 0 : t;
    mat.uniforms.twilight.value = dusk;
  };
}

// The wet plaza and the lagoon share one horizontal plane and one reflected
// camera. Only substantial geometry enters that camera's visibility layer.
function reflections(root, player, hdr) {
  const ring = new T.RingGeometry(4.4, 9.76, 112);
  const pond = new T.CircleGeometry(1, 96)
    .scale(9.34, 6.43, 1)
    .translate(lake.x, -lake.z, 0);
  const size = innerWidth < 760 ? 256 : 512;
  const surface = new Reflector(mergeGeometries([ring, pond]), {
    textureWidth: size,
    textureHeight: size,
    clipBias: 0.0004,
    multisample: 0,
  });
  ring.dispose();
  pond.dispose();
  if (!hdr) surface.getRenderTarget().texture.type = T.UnsignedByteType;
  surface.name = "Plaza and lagoon reflections";
  surface.visible = false;
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = 0.031;
  surface.material.transparent = true;
  surface.material.depthWrite = false;
  surface.material.uniforms.time = { value: 0 };
  surface.material.vertexShader = `
   uniform mat4 textureMatrix;
   varying vec4 projective;
   varying vec3 worldPoint;
   void main(){
     worldPoint=(modelMatrix*vec4(position,1.)).xyz;
     projective=textureMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`;
  surface.material.fragmentShader = `
   varying vec4 projective;
   varying vec3 worldPoint;
   uniform sampler2D tDiffuse;
   uniform float time;
   void main(){
     vec2 p=worldPoint.xz;
     bool lake=length(p)>12.;
     vec2 uv=projective.xy/projective.w;
     vec2 ripples=vec2(sin(p.y*12.+time+sin(p.x*4.)), cos(p.y*7.-time*.72+p.x*5.));
     uv+=ripples*(lake?.0032:.00053);
     vec3 c=texture2D(tDiffuse,uv).rgb;
     float grazing=1.-abs(normalize(cameraPosition-worldPoint).y);
     float a=lake?.35+.44*grazing:.052+.22*pow(grazing,2.);
     gl_FragColor=vec4(c+vec3(lake?.021:.005)*ripples.x,a);
     #include <colorspace_fragment>
   }`;
  surface.camera.layers.set(6);
  root.traverse((o) => {
    if (
      o.isLight ||
      (o.isMesh &&
        !o.material.transparent &&
        (o.material.vertexColors ||
          o.material.isShaderMaterial ||
          o.geometry.attributes.position.count > 250))
    )
      o.layers.enable(6);
  });
  player.traverse((o) => {
    if (o.isMesh) o.layers.enable(6);
  });
  const capture = surface.onBeforeRender;
  const previousEye = new T.Vector3(),
    previousLook = new T.Quaternion();
  let last = -Infinity,
    clock = 0,
    interval = 0,
    mainCamera,
    aspect = 0,
    wasVisible = false;
  surface.onBeforeRender = function (renderer, scene, camera, ...args) {
    if (camera !== mainCamera) return;
    const distance = previousEye.distanceToSquared(camera.position);
    const turn = 1 - Math.abs(previousLook.dot(camera.quaternion));
    // Keep water ripples moving at display rate. Reuse the mirrored scene
    // between captures, except for camera cuts, resizes and fast turns.
    if (
      aspect === camera.aspect &&
      distance < 0.4 &&
      turn < 0.003 &&
      clock - last < (distance < 0.0005 && turn < 0.000003 ? 0.36 : interval)
    )
      return;
    aspect = camera.aspect;
    previousEye.copy(camera.position);
    previousLook.copy(camera.quaternion);
    last = clock;
    capture.call(this, renderer, scene, camera, ...args);
  };
  surface.raycast = () => {};
  root.add(surface);
  return {
    begin(camera, t, quality) {
      mainCamera = camera;
      clock = t;
      const { x, y, z } = camera.position;
      surface.visible =
        y > 0.08 &&
        y < 18 &&
        (x * x + z * z < 29 ** 2 ||
          (x - lake.x) ** 2 + (z - lake.z) ** 2 < 23 ** 2);
      if (surface.visible && !wasVisible) last = -Infinity;
      wasVisible = surface.visible;
      interval = quality < 0.9 ? 0.125 : 0.066;
      surface.material.uniforms.time.value = t;
    },
    end() {
      surface.visible = false;
    },
    reset() {
      wasVisible = false;
    },
  };
}

export function worldLight(renderer, hub, player) {
  const { sun, fill, water, skySun } = hub.lighting;
  // The visible disc, shadow direction and haze all follow one sun.
  skySun.value = sun.position;
  const precision =
    renderer.extensions.has("EXT_color_buffer_float") ||
    renderer.extensions.has("EXT_color_buffer_half_float");
  const reflectionsPass = reflections(hub.root, player, precision);
  const finish = atmosphere(renderer, sun, precision);
  const settings = { shadow: renderer.shadowMap.type };
  let shadowAt = -Infinity;
  const shadowOrigin = new T.Vector3();
  sun.shadow.autoUpdate = false;
  if (innerWidth < 760) sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 1.95;
  sun.shadow.normalBias = 0.041;
  sun.shadow.camera.updateProjectionMatrix();
  water.material = new T.MeshStandardMaterial({
    color: 0x497483,
    roughness: 0.32,
    metalness: 0.24,
  });
  let environment = null,
    active = null;
  // Venice Sunset, Poly Haven (CC0). Three generates a prefiltered radiance
  // map from the full-range file, separate from the game's visible sky.
  // Three's PMREM prefilter requires a renderable half-float texture.
  if (precision) {
    new HDRLoader().load(
      "/venice_sunset_1k.hdr",
      (tex) => {
        tex.mapping = T.EquirectangularReflectionMapping;
        environment = tex;
        if (active) active.environment = tex;
      },
      undefined,
      (err) => console.warn("Using hemisphere lighting", err),
    );
  }
  return {
    enter(scene) {
      shadowAt = -Infinity;
      reflectionsPass.reset();
      active = scene;
      settings.env = scene.environment;
      settings.intensity = scene.environmentIntensity;
      scene.environment = environment;
      renderer.shadowMap.type = T.PCFShadowMap;
    },
    leave(scene) {
      active = null;
      scene.environment = settings.env;
      scene.environmentIntensity = settings.intensity;
      renderer.shadowMap.type = settings.shadow;
      reflectionsPass.end();
    },
    render(scene, camera, t, quality) {
      const dusk = hub.dusk;
      scene.environmentIntensity = 0.45 - 0.23 * dusk;
      fill.intensity = (environment ? 0.78 : 1.43) - 0.36 * dusk;
      sun.position.set(-42 - 10 * dusk, 34 - 29.6 * dusk, 22 - 40.2 * dusk);
      sun.intensity = 2.77 - 1.65 * dusk;
      const moved = shadowOrigin.distanceToSquared(player.position) > 0.0025;
      if (moved || t - shadowAt > (quality < 0.9 ? 0.18 : 0.1)) {
        shadowOrigin.copy(player.position);
        sun.shadow.needsUpdate = true;
        shadowAt = t;
      }
      reflectionsPass.begin(camera, t, quality);
      finish(scene, camera, t, dusk, quality);
      reflectionsPass.end();
    },
  };
}
