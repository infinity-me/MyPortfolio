import * as T from "three";
import {
  V,
  group,
  box,
  ell,
  mesh,
  cyl,
  ring,
  glow,
  rand,
  lit,
  pi,
  tau,
  ease,
  place,
} from "./shapes";
const noise = `
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 e=vec2(0,1);
 return mix(mix(mix(hash(i),hash(i+e.yxx),f.x),mix(hash(i+e.xyx),hash(i+e.yyx),f.x),f.y),
 mix(mix(hash(i+e.xxy),hash(i+e.yxy),f.x),mix(hash(i+e.xyy),hash(i+e.yyy),f.x),f.y),f.z);
}
float fb(vec3 p){return n(p)*.51+n(p*2.04)*.26+n(p*4.27)*.14+n(p*8.64)*.065+n(p*17.5)*.035;}
`;
const surface =
  `
varying vec3 point;
varying vec3 worldN;
varying vec3 eye;
uniform float seconds;
uniform sampler2D city;
uniform vec3 sun;
uniform float detail;
` +
  noise +
  `
void main(){
 vec3 p=normalize(point);vec3 N=normalize(worldN);
 float edge=pow(1.-max(dot(normalize(eye),N),0.),3.);
 float day=dot(N,sun);
 float sunlit=smoothstep(-.14,.4,day);
 float h=fb(p*4.7+1.34)+.07*n(p*33.);
 float coast=smoothstep(.532,.554,h);
 float ridge=abs(fb(p*14.)-.47);
 vec3 sea=mix(vec3(.005,.028,.114),vec3(.019,.394,.476),smoothstep(.32,.55,h));
 vec3 continent=mix(vec3(.05,.205,.122),vec3(.377,.485,.184),n(p*32.));
 continent=mix(continent,vec3(.73,.563,.25),smoothstep(.54,.565, .54+max(0.,.561-h)));
 continent=mix(continent,vec3(.34,.266,.224),smoothstep(.62,.74,h+ridge*.28));
 continent=mix(continent,vec3(.93,.861,.781),smoothstep(.7,.77,h+ridge*.43));
 vec3 base=mix(sea,continent,coast);
 vec2 geo=vec2(p.x,-p.z)*128.;
 float d=length(geo);
 float local=step(0.,p.y)*(1.-smoothstep(68.05,69.88,d));
 if(p.y>0.&&d<78.)base=mix(sea,base,smoothstep(69.,78.,d));
 vec3 streets=texture2D(city,geo/140.+.5).rgb;
 base=mix(base,streets,local);
 float clouds=fb(vec3(p.x*7.,p.y*12.,p.z*9.)+vec3(seconds*.014,1.,0.));
 float vapor=smoothstep(.552,.716,clouds)*(1.-local*.85);
 base=mix(base,vec3(.89,.91,1.),vapor*.89);
 float town=step(.81,hash(floor(p*426.)))*smoothstep(.52,.8,n(p*49.))*coast;
 float lamps=max(town,local*smoothstep(.48,.73,streets.r)*step(.77,hash(vec3(floor(geo*1.5),2.))));
 vec3 c=base*(.041+sunlit*(.36+.73*max(day,0.)))+vec3(1.,.449,.097)*lamps*(1.-sunlit)*1.8;
 c+=vec3(.037,.26,.77)*edge*(.26+sunlit)*1.46;
 c+=vec3(.94,.228,.045)*exp(-abs(day)*10.)*(edge+.086);
 c+=vec3(.44,.642,.86)*pow(max(0.,dot(reflect(-sun,N),normalize(eye))),42.)*(1.-coast)*(1.-local)*.38;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
export function cosmos(city) {
  const epoch = performance.now() / 1000;
  const space = new T.Scene(),
    r = rand(425),
    playerWorld = group(space, 0, -128, 0);
  space.background = new T.Color(0x020413);
  const sun = V(-0.82, 0.52, -0.37).normalize();
  const material = new T.ShaderMaterial({
    uniforms: {
      seconds: { value: 0 },
      city: { value: city },
      sun: { value: sun },
      detail: { value: 1 },
    },
    vertexShader: `varying vec3 point;varying vec3 worldN;varying vec3 eye;
 void main(){point=position;worldN=mat3(modelMatrix)*normal;vec4 wp=modelMatrix*vec4(position,1.);eye=cameraPosition-wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader: surface,
  });
  const globe = mesh(
    playerWorld,
    new T.SphereGeometry(128, 160, 96),
    material,
    0,
    0,
    0,
  );
  const halo = new T.ShaderMaterial({
    side: T.BackSide,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: { light: { value: sun } },
    vertexShader: `varying vec3 v;varying vec3 e;void main(){v=mat3(modelMatrix)*normal;e=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 v;varying vec3 e;uniform vec3 light;void main(){vec3 d=normalize(v);float exposure=dot(d,light);float falloff=smoothstep(.0,.42,abs(dot(d,normalize(e))));vec3 color=mix(vec3(.27,.56,1.),vec3(1.,.47,.16),exp(-abs(exposure)*6.));gl_FragColor=vec4(color,falloff*falloff*(.32+max(exposure,0.)));}`,
  });
  mesh(playerWorld, new T.SphereGeometry(134, 120, 64), halo, 0, 0, 0);
  // Uneven terrain along several continental ridges and miniature conifer clusters.
  const terrain = new T.InstancedMesh(
    new T.ConeGeometry(1, 1, 6),
    new T.MeshStandardMaterial({ flatShading: true }),
    740,
  );
  const dummy = new T.Object3D();
  for (let j = 0; j < 740; j++) {
    const k = Math.floor(j / 74),
      q = (j % 74) / 74,
      a = k * 2.4 + 0.83 * q,
      b = 0.23 + k * 0.263 + 0.14 * Math.sin(q * 7) + r() * 0.084;
    const axis = V(
      Math.sin(b) * Math.cos(a),
      Math.cos(b),
      Math.sin(b) * Math.sin(a),
    );
    if (axis.y > 0.861) axis.y *= -1;
    const height = 1.32 + r() * 4;
    dummy.position.copy(axis).multiplyScalar(127.16);
    dummy.quaternion.setFromUnitVectors(V(0, 1, 0), axis);
    dummy.scale.set(1.24, height * 1.83, 1.28);
    dummy.updateMatrix();
    terrain.setMatrixAt(j, dummy.matrix);
    terrain.setColorAt(
      j,
      new T.Color(k % 2 ? 0x3d8773 : height > 4 ? 0xf7dec3 : 0x9e8876),
    );
  }
  playerWorld.add(terrain);
  space.add(new T.AmbientLight(0x768bc7, 0.4));
  const key = place(space, new T.DirectionalLight(0xffe4b8, 2.42), ...sun);
  // Stars and two diffuse spiral galaxies are single point clouds.
  const vertex = [],
    colors = [];
  function star(x, y, z, c, bright) {
    vertex.push(x, y, z);
    colors.push(...new T.Color(c).multiplyScalar(bright).toArray());
  }
  for (let j = 0; j < 10700; j++)
    star(
      (r() - 0.5) * 5300,
      -1230 - r() * 1600,
      (r() - 0.5) * 3880,
      [0xffd3af, 0xc2ecff, 0xa7bfff][j % 3],
      0.11 + r() ** 5 * 1.6,
    );
  for (let s of [-1, 1]) {
    for (let j = 0; j < 6300; j++) {
      const d = r() ** 1.6 * 323,
        a = d * 0.019 + ((j % 3) * tau) / 3 + r() * 1.24,
        l = Math.cos(a) * d + r() * 53,
        z = Math.sin(a) * d * 0.31 + 58 * r();
      star(
        1190 * s + l,
        -2160 + r() * 26,
        -765 * s + z - l * 0.32,
        j % 2 ? 0x8260d3 : 0xeab692,
        0.011 * (1 - d / 325),
      );
    }
    glow(space, 0xb984ff, 930 * s, -2000, -551 * s, 675, 303, 0.144);
  }
  // Extend the field past both edges of the off-axis cinematic camera.
  const around = rand(810);
  for (let j = 0; j < 12500; j++) {
    const x = (around() - 0.5) * 9200,
      z = (around() - 0.5) * 6000;
    if (Math.abs(x) < 2650 && Math.abs(z) < 1940) continue;
    star(
      x,
      -1230 - around() * 1600,
      z,
      j % 2 ? 0x98c9ff : 0xffd1b8,
      0.12 + around() ** 7 * 0.89,
    );
  }
  const points = new T.BufferGeometry();
  points.setAttribute("position", new T.Float32BufferAttribute(vertex, 3));
  points.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  space.add(
    new T.Points(
      points,
      new T.PointsMaterial({
        vertexColors: true,
        size: 1.32,
        sizeAttenuation: false,
        blending: T.AdditiveBlending,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      }),
    ),
  );
  const sky = mesh(
    space,
    new T.PlaneGeometry(38400, 26000),
    new T.ShaderMaterial({
      vertexShader:
        "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 u;" +
        noise +
        `void main(){vec2 xy=(u-.5)*4.;float w=fb(vec3(xy*15.,2.));float v=pow(fb(vec3(xy*21.,w*3.)),3.);float line=exp(-abs(xy.y+xy.x*.56-.061+w*.10)*14.);vec3 col=mix(vec3(.048,.124,.35),vec3(.378,.062,.212),w);gl_FragColor=vec4(vec3(.002,.004,.017)+col*v*line*.84,1.);
 #include <colorspace_fragment>
 }`,
    }),
    0,
    -3180,
    0,
  );
  sky.rotation.x = -pi / 2;
  const distantSun = group(space, 422, -1030, -549);
  ell(distantSun, lit(0xfffad6), 0, 0, 0, 36, 36, 36);
  glow(distantSun, 0xff8938, 0, 25, 0, 633, 633, 0.86);
  glow(distantSun, 0xffdf7b, 0, 31, 0, 774, 58, 0.48);
  const worlds = [],
    moons = [];
  for (let i = 0; i < 6; i++) {
    const [x, y, z, size, c] = [
      [193, -156, 58, 19, 0xcfbbab],
      [-685, -755, 348, 82, 0xd3936f],
      [628, -722, 216, 49, 0x8881e7],
      [-466, -654, -402, 34, 0x79dce8],
      [238, -798, 501, 28, 0xe5ac84],
      [623, -953, -340, 25, 0xa1c6af],
    ][i];
    const o = group(space, x, y, z);
    o.rotation.z = 0.36;
    const ball = ell(o, c, 0, 0, 0, size, size, size);
    if (i) {
      const planet = new T.ShaderMaterial({
        uniforms: {
          tint: { value: new T.Color(c) },
          sun: { value: sun },
          bands: { value: i < 3 ? 1 : 0 },
          odd: { value: i },
        },
        vertexShader: `varying vec3 point, worldN, eye;
        void main(){
          point=position;
          worldN=mat3(modelMatrix)*normal;
          vec4 wp=modelMatrix*vec4(position,1.);
          eye=cameraPosition-wp.xyz;
          gl_Position=projectionMatrix*viewMatrix*wp;
        }`,
        fragmentShader:
          noise +
          `varying vec3 point,worldN,eye;
        uniform vec3 tint,sun;
        uniform float bands,odd;
        void main(){
          vec3 p=normalize(point);
          vec3 N=normalize(worldN);
          float cloud=fb(p*4.2+odd);
          float band=p.z+cloud*.09;
          float jet=.45+.32*sin(band*29.)+.14*sin(band*65.)+.09*sin(band*101.);
          float tintMix=mix(smoothstep(.25,.79,cloud),jet,bands);
          vec3 albedo=mix(tint*.36,tint+vec3(.36,.26,.17),tintMix);
          float facing=max(0.,dot(N,normalize(eye)));
          float light=dot(N,sun);
          vec3 color=albedo*(.042+.86*smoothstep(-.18,.94,light));
          color+=(.22+tint)*.43*pow(1.-facing,3.)*(.21+smoothstep(-.5,.7,light));
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
        }`,
      });
      ball.material = planet;
      ball.rotation.x = 0.62;
    }
    if (i !== 0) worlds.push(ball);
    if (i === 1 || i === 2)
      for (let j = 0; j < 9; j++)
        ring(
          o,
          new T.MeshStandardMaterial({
            color: c,
            side: T.DoubleSide,
            transparent: true,
            depthWrite: false,
            opacity: 0.45 + 0.38 * Math.sin(1.8 * j),
          }),
          0,
          0,
          0,
          size * (1.31 + j * 0.062),
          size * 0.021,
        ).rotation.x = 0.62;
    if (i === 0)
      for (let j = 0; j < 28; j++) {
        const q = V(r() - 0.5, r() - 0.5, r() - 0.5)
          .normalize()
          .multiplyScalar(18.54);
        ell(o, 0xaf9e8e, ...q, 2.82, 1.79, 2.63, true);
      }
    moons.push({ o, x, y, z });
  }
  const rocks = new T.InstancedMesh(
    new T.DodecahedronGeometry(1),
    new T.MeshStandardMaterial({ color: 0xae8c79, flatShading: true }),
    229,
  );
  for (let i = 0; i < 229; i++) {
    const a = r() * tau,
      d = 308 + r() * 36;
    dummy.position.set(
      Math.sin(a) * d,
      -269 + r() * 63,
      Math.cos(a) * d * 0.69 + Math.sin(a) * 96,
    );
    dummy.scale.setScalar(0.53 + r() * 3.9);
    dummy.rotation.set(r() * 3, a, 1);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  space.add(rocks);
  const sats = [];
  for (let i = 0; i < 4; i++) {
    const sat = group(space);
    box(sat, 0xdfcfbc, 0, 0, 0, 3.5, 3.5, 4);
    for (let s of [-1, 1])
      for (let k = 0; k < 4; k++)
        box(sat, 0x4574ad, s * (3 + k * 1.66), 0, 0, 1.52, 0.34, 4.37);
    sats.push(sat);
  }
  const meteor = group(space);
  for (let j = 0; j < 17; j++)
    glow(
      meteor,
      0xb2dbff,
      j * -6,
      0,
      -j * 2,
      21 - j,
      10 - j * 0.52,
      (17 - j) / 26,
    );
  return {
    space,
    playerWorld,
    worlds,
    animate(t, stage) {
      material.uniforms.seconds.value = t;
      const a = (t - epoch) * 0.061;
      sun.set(-Math.cos(a), 0.57 + 0.83 * Math.sin(a), -0.34).normalize();
      key.position.copy(sun);
      moons.forEach(({ o, x, y, z }, j) => {
        const a = t * (j ? 0.008 : 0.088) + j * 0.26;
        o.position.set(
          x * Math.cos(a) + z * Math.sin(a),
          y + 18 * Math.sin(a),
          z * Math.cos(a) - x * Math.sin(a),
        );
      });
      rocks.rotation.y = t * 0.016;
      meteor.position.set((t % 12) * 544 - 920, -628, (t % 12) * 181 - 546);
      meteor.visible = t % 12 < 3.6;
      sats.forEach((o, i) => {
        const a = i * 1.57 + t * 0.28;
        o.position.set(
          171 * Math.cos(a),
          -128 + 92 * Math.sin(a),
          145 * Math.sin(a),
        );
        o.rotation.y = a;
      });
    },
  };
}
