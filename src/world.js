import * as THREE from 'three';

/**
 * Generates a soft striped canvas texture (for booth awnings and roofs).
 */
function createStripeTexture(colorA, colorB, stripes = 12, horizontal = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const step = 512 / stripes;

  for (let i = 0; i < stripes; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    if (horizontal) {
      ctx.fillRect(0, i * step, 512, step + 1);
    } else {
      ctx.fillRect(i * step, 0, step + 1, 512);
    }
  }

  // Subtle fabric weave shading
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, 'rgba(255,255,255,0.08)');
  grad.addColorStop(1, 'rgba(25,10,18,0.16)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Generates a vintage warm illuminated sign texture.
 */
function createSignTexture(title, subtitle = '', options = {}) {
  const {
    bg = '#3c1b2c',
    border = '#f5c76e',
    text = '#fff2d6',
    accent = '#ff9fb2',
    width = 512,
    height = 160,
  } = options;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Rich gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, bg);
  grad.addColorStop(1, '#24101d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Double gold frame
  ctx.strokeStyle = border;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, width - 20, height - 20);
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  // Title text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = text;
  ctx.shadowColor = 'rgba(255, 204, 112, 0.65)';
  ctx.shadowBlur = 12;
  ctx.font = subtitle
    ? 'bold 56px Georgia, "Times New Roman", serif'
    : 'bold 68px Georgia, "Times New Roman", serif';
  ctx.fillText(title, width / 2, subtitle ? height * 0.43 : height * 0.52);

  if (subtitle) {
    ctx.shadowBlur = 6;
    ctx.fillStyle = accent;
    ctx.font = '600 24px "DM Sans", sans-serif';
    ctx.fillText(subtitle, width / 2, height * 0.76);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a subtle warm cobblestone midway texture.
 */
function createMidwayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#332533';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 16;
  const cols = 8;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r += 1) {
    const offset = r % 2 === 0 ? 0 : cw / 2;
    for (let c = -1; c <= cols; c += 1) {
      const shade = 48 + Math.sin(r * 3.7 + c * 5.3) * 8 + ((r * 7 + c * 13) % 7);
      const warm = 6 + ((r * 3 + c * 5) % 8);
      ctx.fillStyle = `rgb(${Math.round(shade + warm + 6)}, ${Math.round(shade - 2)}, ${Math.round(shade + 8)})`;
      const x = c * cw + offset + 2;
      const y = r * rh + 2;
      ctx.beginPath();
      ctx.roundRect(x, y, cw - 4, rh - 4, 5);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 2);
  return tex;
}

/**
 * Soft radial glow sprite texture for ground light pools and sparkles.
 */
function createGlowTexture(inner = 'rgba(255,214,138,0.85)', outer = 'rgba(255,140,120,0)') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.35, inner.replace(/[\d.]+\)$/, '0.35)'));
  grad.addColorStop(1, outer);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a small stylized plush teddy bear prize.
 */
function createTeddyBear(furColor = '#a86c43', ribbonColor = '#d4455d') {
  const bear = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({
    color: furColor,
    roughness: 0.9,
    metalness: 0.02,
  });
  const snoutMat = new THREE.MeshStandardMaterial({
    color: '#e6c39f',
    roughness: 0.85,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: '#231618',
    roughness: 0.35,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    roughness: 0.55,
  });

  // Body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), furMat);
  body.scale.set(1, 1.15, 0.88);
  body.position.y = 0.24;
  bear.add(body);

  // Belly patch
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), snoutMat);
  belly.scale.set(1, 1.1, 0.4);
  belly.position.set(0, 0.24, 0.16);
  bear.add(belly);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 14), furMat);
  head.position.y = 0.56;
  bear.add(head);

  // Ears
  const earGeo = new THREE.SphereGeometry(0.065, 10, 10);
  const earL = new THREE.Mesh(earGeo, furMat);
  earL.position.set(-0.13, 0.69, 0);
  const earR = new THREE.Mesh(earGeo, furMat);
  earR.position.set(0.13, 0.69, 0);
  bear.add(earL, earR);

  // Snout & nose
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), snoutMat);
  snout.scale.set(1.1, 0.82, 0.75);
  snout.position.set(0, 0.53, 0.145);
  bear.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), darkMat);
  nose.position.set(0, 0.55, 0.19);
  bear.add(nose);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.02, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, darkMat);
  eyeL.position.set(-0.06, 0.59, 0.145);
  const eyeR = new THREE.Mesh(eyeGeo, darkMat);
  eyeR.position.set(0.06, 0.59, 0.145);
  bear.add(eyeL, eyeR);

  // Limbs
  const armGeo = new THREE.CapsuleGeometry(0.055, 0.12, 6, 10);
  const armL = new THREE.Mesh(armGeo, furMat);
  armL.position.set(-0.22, 0.31, 0.04);
  armL.rotation.z = 0.55;
  const armR = new THREE.Mesh(armGeo, furMat);
  armR.position.set(0.22, 0.31, 0.04);
  armR.rotation.z = -0.55;
  bear.add(armL, armR);

  const legGeo = new THREE.CapsuleGeometry(0.065, 0.1, 6, 10);
  const legL = new THREE.Mesh(legGeo, furMat);
  legL.position.set(-0.11, 0.08, 0.14);
  legL.rotation.x = Math.PI / 2 - 0.15;
  const legR = new THREE.Mesh(legGeo, furMat);
  legR.position.set(0.11, 0.08, 0.14);
  legR.rotation.x = Math.PI / 2 - 0.15;
  bear.add(legL, legR);

  // Red bow ribbon at neck
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 16), ribbonMat);
  bow.rotation.x = Math.PI / 2;
  bow.position.y = 0.43;
  bear.add(bow);

  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), ribbonMat);
  knot.position.set(0, 0.41, 0.12);
  bear.add(knot);

  bear.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return bear;
}

/**
 * Builds the entire dreamy twilight carnival world.
 */
export function createWorld(scene) {
  const world = new THREE.Group();
  scene.add(world);

  // Tracked animated bulbs for organic twinkling
  const twinkleBulbs = [];
  const registerBulb = (mesh, phase, speed = 2.0, baseIntensity = 1.6) => {
    twinkleBulbs.push({ mesh, phase, speed, baseIntensity });
  };

  // Shared materials
  const bulbGeo = new THREE.SphereGeometry(0.068, 10, 8);
  const makeBulbMat = (color, intensity = 1.8) =>
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: intensity,
      roughness: 0.2,
      metalness: 0,
    });

  const bulbGoldColor = new THREE.Color('#ffd37a');
  const bulbRoseColor = new THREE.Color('#ff9ab2');
  const bulbAmberColor = new THREE.Color('#ffab5c');

  const woodDarkMat = new THREE.MeshStandardMaterial({
    color: '#462b26',
    roughness: 0.85,
    metalness: 0.05,
  });
  const woodWarmMat = new THREE.MeshStandardMaterial({
    color: '#734435',
    roughness: 0.78,
    metalness: 0.04,
  });
  const creamTrimMat = new THREE.MeshStandardMaterial({
    color: '#f4e3c6',
    roughness: 0.65,
    metalness: 0.04,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#c99950',
    roughness: 0.35,
    metalness: 0.68,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: '#251e2c',
    roughness: 0.52,
    metalness: 0.58,
  });

  // ---------------------------------------------------------------------------
  // 1. Twilight Gradient Sky Dome
  // ---------------------------------------------------------------------------
  const skyGeo = new THREE.SphereGeometry(95, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color('#0c1028') },
      midColor: { value: new THREE.Color('#2a1d48') },
      horizonColor: { value: new THREE.Color('#7c3f58') },
      glowColor: { value: new THREE.Color('#c77a5c') },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 glowColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y;
        float t1 = smoothstep(-0.08, 0.24, h);
        float t2 = smoothstep(0.18, 0.85, h);
        vec3 col = mix(horizonColor, midColor, t1);
        col = mix(col, topColor, t2);
        // Subtle warm sunset/twilight band near horizon
        float band = exp(-abs(h - 0.02) * 9.0) * 0.38;
        col += glowColor * band;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  world.add(skyDome);

  // Soft glowing crescent/full moon high behind the Ferris wheel
  const moonGroup = new THREE.Group();
  moonGroup.position.set(17, 21, -38);
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 24, 24),
    new THREE.MeshBasicMaterial({ color: '#fff1cf', fog: false })
  );
  moonGroup.add(moonMesh);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture('rgba(255,228,176,0.55)', 'rgba(255,180,140,0)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  moonHalo.scale.set(12, 12, 1);
  moonGroup.add(moonHalo);
  world.add(moonGroup);

  // ---------------------------------------------------------------------------
  // 2. Ground, Midway Path, Curbs & Warm Light Pools
  // ---------------------------------------------------------------------------
  const outerGround = new THREE.Mesh(
    new THREE.CircleGeometry(90, 48),
    new THREE.MeshStandardMaterial({
      color: '#1f1728',
      roughness: 0.96,
      metalness: 0.02,
    })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.02;
  outerGround.receiveShadow = true;
  world.add(outerGround);

  const midwayTex = createMidwayTexture();
  const midwayPath = new THREE.Mesh(
    new THREE.PlaneGeometry(58, 5.2),
    new THREE.MeshStandardMaterial({
      map: midwayTex,
      roughness: 0.88,
      metalness: 0.04,
      color: '#cbb2c2',
    })
  );
  midwayPath.rotation.x = -Math.PI / 2;
  midwayPath.position.set(2, 0.0, 0.4);
  midwayPath.receiveShadow = true;
  world.add(midwayPath);

  // Plaza apron under attractions
  const plazaPad = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 12.2),
    new THREE.MeshStandardMaterial({
      color: '#2c1f2e',
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  plazaPad.rotation.x = -Math.PI / 2;
  plazaPad.position.set(1.5, -0.008, -5.8);
  plazaPad.receiveShadow = true;
  world.add(plazaPad);

  // Decorative low curb borders along the walkway
  const curbGeo = new THREE.BoxGeometry(58, 0.14, 0.24);
  const curbMat = new THREE.MeshStandardMaterial({ color: '#6b5357', roughness: 0.82 });
  const backCurb = new THREE.Mesh(curbGeo, curbMat);
  backCurb.position.set(2, 0.07, -2.25);
  backCurb.receiveShadow = true;
  const frontCurb = new THREE.Mesh(curbGeo, curbMat);
  frontCurb.position.set(2, 0.07, 3.05);
  frontCurb.receiveShadow = true;
  world.add(backCurb, frontCurb);

  // Warm additive glow pools on the path in front of each attraction
  const poolTex = createGlowTexture('rgba(255,198,118,0.42)', 'rgba(255,120,110,0)');
  const poolMat = new THREE.MeshBasicMaterial({
    map: poolTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0.75,
  });
  [-10, 0, 12].forEach((px) => {
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 6.2), poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(px, 0.015, 0.1);
    world.add(pool);
  });

  // Distant decorative pine silhouettes & carnival pennant tents for cozy horizon depth
  const treeMat = new THREE.MeshStandardMaterial({
    color: '#1b1629',
    roughness: 0.95,
  });
  const treePositions = [
    [-22, -9], [-18, -11], [-14.5, -9.5], [-5.2, -10.5],
    [5.8, -11], [21.5, -9.8], [25.5, -12], [29, -8.5],
  ];
  treePositions.forEach(([tx, tz], idx) => {
    const tree = new THREE.Group();
    const scale = 0.85 + (idx % 3) * 0.25;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.22, 1.2, 6),
      woodDarkMat
    );
    trunk.position.y = 0.6;
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.8, 7), treeMat);
    c1.position.y = 2.1;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.3, 7), treeMat);
    c2.position.y = 3.6;
    tree.add(trunk, c1, c2);
    tree.scale.setScalar(scale);
    tree.position.set(tx, 0, tz);
    world.add(tree);
  });

  // Small distant festive striped gazebo tents flanking the background
  const tentStripe = createStripeTexture('#6e2f46', '#e7c9a6', 10);
  const addMiniTent = (x, z, scale = 1) => {
    const tent = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 1.7, 1.8, 8),
      new THREE.MeshStandardMaterial({ color: '#3b2434', roughness: 0.88 })
    );
    base.position.y = 0.9;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(2.05, 1.6, 8),
      new THREE.MeshStandardMaterial({ map: tentStripe, roughness: 0.75 })
    );
    roof.position.y = 2.55;
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 10, 10),
      makeBulbMat('#ffd17d', 2.0)
    );
    glow.position.y = 3.4;
    tent.add(base, roof, glow);
    tent.scale.setScalar(scale);
    tent.position.set(x, 0, z);
    world.add(tent);
  };
  addMiniTent(-17.5, -6.4, 0.9);
  addMiniTent(6.0, -7.2, 0.82);
  addMiniTent(20.5, -6.8, 0.95);

  // Wooden benches along the midway
  const addBench = (x, z) => {
    const bench = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.52), woodWarmMat);
    seat.position.y = 0.48;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.42, 0.08), woodWarmMat);
    back.position.set(0, 0.78, -0.22);
    back.rotation.x = -0.14;
    const legGeo = new THREE.BoxGeometry(0.1, 0.48, 0.44);
    const l1 = new THREE.Mesh(legGeo, ironMat);
    l1.position.set(-0.66, 0.24, 0);
    const l2 = new THREE.Mesh(legGeo, ironMat);
    l2.position.set(0.66, 0.24, 0);
    bench.add(seat, back, l1, l2);
    bench.position.set(x, 0, z);
    bench.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    world.add(bench);
  };
  addBench(-5.1, -1.65);
  addBench(5.2, -1.65);

  // ---------------------------------------------------------------------------
  // 3. Attraction #1: Ticket / Entrance Booth (x ≈ -10)
  // ---------------------------------------------------------------------------
  const entranceGroup = new THREE.Group();
  entranceGroup.position.set(-10, 0, 0);
  world.add(entranceGroup);

  // Charming octagonal ticket booth slightly behind the walkway
  const booth = new THREE.Group();
  booth.position.set(0.5, 0, -3.5);
  entranceGroup.add(booth);

  const boothStripe = createStripeTexture('#8f2e45', '#fff0d8', 10);
  const boothBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1.46, 1.25, 8),
    woodWarmMat
  );
  boothBase.position.y = 0.625;
  boothBase.castShadow = true;
  boothBase.receiveShadow = true;
  booth.add(boothBase);

  // Decorative cream trim ledge/counter
  const counterLedge = new THREE.Mesh(
    new THREE.CylinderGeometry(1.56, 1.52, 0.14, 8),
    creamTrimMat
  );
  counterLedge.position.y = 1.26;
  booth.add(counterLedge);

  // Warm glowing glass window cylinder
  const windowGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(1.16, 1.16, 1.22, 8),
    new THREE.MeshStandardMaterial({
      color: '#ffdf9e',
      emissive: '#ffb65c',
      emissiveIntensity: 1.15,
      roughness: 0.25,
      metalness: 0.1,
    })
  );
  windowGlow.position.y = 1.9;
  booth.add(windowGlow);

  // Corner timber mullions
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 1.32, 6),
      creamTrimMat
    );
    post.position.set(Math.cos(angle) * 1.22, 1.9, Math.sin(angle) * 1.22);
    booth.add(post);
  }

  // Peaked striped booth roof
  const roofRim = new THREE.Mesh(
    new THREE.CylinderGeometry(1.76, 1.76, 0.22, 8),
    woodDarkMat
  );
  roofRim.position.y = 2.66;
  booth.add(roofRim);

  const boothRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.92, 1.55, 8),
    new THREE.MeshStandardMaterial({ map: boothStripe, roughness: 0.7 })
  );
  boothRoof.position.y = 3.52;
  boothRoof.castShadow = true;
  booth.add(boothRoof);

  const roofFinial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), brassMat);
  roofFinial.position.y = 4.35;
  booth.add(roofFinial);

  // Ticket booth sign facing walkway
  const ticketsSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.62, 0.12),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('TICKETS', 'NYE MIDWAY', {
        bg: '#4b1f33',
        border: '#f6cb75',
      }),
      emissive: '#3d1c16',
      emissiveIntensity: 0.35,
      roughness: 0.5,
    })
  );
  ticketsSign.position.set(0, 2.86, 1.62);
  booth.add(ticketsSign);

  // Twinkling eaves bulbs around ticket booth roof rim
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const isRose = i % 2 === 1;
    const bulb = new THREE.Mesh(
      bulbGeo,
      makeBulbMat(isRose ? bulbRoseColor : bulbGoldColor, 2.0)
    );
    bulb.scale.setScalar(0.85);
    bulb.position.set(Math.cos(a) * 1.74, 2.55, Math.sin(a) * 1.74);
    booth.add(bulb);
    registerBulb(bulb, i * 0.55, 2.2, 2.0);
  }

  // Welcoming brass stanchions + velvet ropes flanking the booth front
  const ropeMat = new THREE.MeshStandardMaterial({ color: '#b8324d', roughness: 0.65 });
  [-1.9, -0.95, 0.95, 1.9].forEach((sx) => {
    const stanchion = new THREE.Group();
    const sBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 12), brassMat);
    const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.86, 8), brassMat);
    sPole.position.y = 0.45;
    const sTop = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), brassMat);
    sTop.position.y = 0.9;
    stanchion.add(sBase, sPole, sTop);
    stanchion.position.set(sx + 0.5, 0, -1.65);
    entranceGroup.add(stanchion);
  });
  [[-1.4, -0.45], [1.45, 2.4]].forEach(([x1, x2]) => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x1, 0.8, -1.65),
      new THREE.Vector3((x1 + x2) / 2, 0.58, -1.65),
      new THREE.Vector3(x2, 0.8, -1.65)
    );
    const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.025, 6, false), ropeMat);
    entranceGroup.add(rope);
  });

  // Grand welcoming Entrance Arch spanning overhead across the walkway
  const archGroup = new THREE.Group();
  archGroup.position.set(-2.2, 0, 0.4);
  entranceGroup.add(archGroup);

  const archPostGeo = new THREE.CylinderGeometry(0.12, 0.15, 3.8, 10);
  const archPostBack = new THREE.Mesh(archPostGeo, ironMat);
  archPostBack.position.set(0, 1.9, -2.5);
  const archPostFront = new THREE.Mesh(archPostGeo, ironMat);
  archPostFront.position.set(0, 1.9, 2.5);
  archPostBack.castShadow = true;
  archPostFront.castShadow = true;
  archGroup.add(archPostBack, archPostFront);

  const archCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 3.7, -2.5),
    new THREE.Vector3(0, 5.75, 0),
    new THREE.Vector3(0, 3.7, 2.5)
  );
  const archTube = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 28, 0.1, 10, false), brassMat);
  archGroup.add(archTube);

  for (let i = 0; i <= 10; i += 1) {
    const p = archCurve.getPoint(i / 10);
    const b = new THREE.Mesh(
      bulbGeo,
      makeBulbMat(i % 2 === 0 ? bulbGoldColor : bulbRoseColor, 2.1)
    );
    b.position.copy(p).add(new THREE.Vector3(0.08, -0.1, 0));
    archGroup.add(b);
    registerBulb(b, i * 0.48, 2.4, 2.1);
  }

  // Hanging Carnival welcome banner tilted slightly so camera reads it cleanly
  const welcomeBanner = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.72, 3.1),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('CARNIVAL', 'HAPPY NEW YEAR', {
        bg: '#3f182e',
        border: '#f7c96e',
        width: 640,
        height: 160,
      }),
      emissive: '#3b1b1c',
      emissiveIntensity: 0.45,
      roughness: 0.45,
    })
  );
  welcomeBanner.position.set(0, 4.35, 0);
  archGroup.add(welcomeBanner);

  // Warm key light at Entrance
  const entranceLight = new THREE.PointLight('#ffbd72', 18, 13, 1.5);
  entranceLight.position.set(-9.5, 3.8, -1.3);
  world.add(entranceLight);

  // ---------------------------------------------------------------------------
  // 4. Attraction #2: Ring Toss Booth (x ≈ 0)
  // ---------------------------------------------------------------------------
  const ringTossGroup = new THREE.Group();
  ringTossGroup.position.set(0, 0, -3.55);
  world.add(ringTossGroup);

  const boothW = 5.4;
  const boothD = 2.6;

  // Lower counter skirt with warm vertical stripes
  const skirtTex = createStripeTexture('#7f2c3f', '#f2dfc2', 14);
  const counterBase = new THREE.Mesh(
    new THREE.BoxGeometry(boothW, 1.08, boothD),
    new THREE.MeshStandardMaterial({ map: skirtTex, roughness: 0.78 })
  );
  counterBase.position.y = 0.54;
  counterBase.castShadow = true;
  counterBase.receiveShadow = true;
  ringTossGroup.add(counterBase);

  // Wooden counter top
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(boothW + 0.24, 0.12, boothD + 0.3),
    creamTrimMat
  );
  counterTop.position.y = 1.12;
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  ringTossGroup.add(counterTop);

  // Back wall & warm interior recess
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(boothW, 2.75, 0.18),
    new THREE.MeshStandardMaterial({ color: '#472631', roughness: 0.85 })
  );
  backWall.position.set(0, 2.45, -boothD / 2 + 0.09);
  backWall.receiveShadow = true;
  ringTossGroup.add(backWall);

  // Corner support posts
  const cornerGeo = new THREE.BoxGeometry(0.18, 2.72, 0.18);
  [
    [-boothW / 2 + 0.09, 2.46, boothD / 2 - 0.09],
    [boothW / 2 - 0.09, 2.46, boothD / 2 - 0.09],
    [-boothW / 2 + 0.09, 2.46, -boothD / 2 + 0.09],
    [boothW / 2 - 0.09, 2.46, -boothD / 2 + 0.09],
  ].forEach(([cx, cy, cz]) => {
    const post = new THREE.Mesh(cornerGeo, woodWarmMat);
    post.position.set(cx, cy, cz);
    post.castShadow = true;
    ringTossGroup.add(post);
  });

  // Sloped striped awning roof overhanging the counter
  const awningStripe = createStripeTexture('#b93a4d', '#fff0d6', 14);
  const awningMat = new THREE.MeshStandardMaterial({
    map: awningStripe,
    roughness: 0.68,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const awningPanel = new THREE.Mesh(
    new THREE.BoxGeometry(boothW + 0.6, 0.12, boothD + 1.15),
    awningMat
  );
  awningPanel.position.set(0, 3.88, 0.18);
  awningPanel.rotation.x = 0.2;
  awningPanel.castShadow = true;
  ringTossGroup.add(awningPanel);

  // Scalloped front valance bar under awning overhang
  const valance = new THREE.Mesh(
    new THREE.BoxGeometry(boothW + 0.6, 0.34, 0.08),
    awningMat
  );
  valance.position.set(0, 3.48, boothD / 2 + 0.62);
  ringTossGroup.add(valance);

  // Marquee header & "RING TOSS" painted sign
  const rtHeader = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 0.92, 0.16),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('RING TOSS', 'WIN A PRIZE', {
        bg: '#4b1c2d',
        border: '#f7ca70',
      }),
      emissive: '#3e1a18',
      emissiveIntensity: 0.42,
      roughness: 0.45,
    })
  );
  rtHeader.position.set(0, 4.5, boothD / 2 + 0.15);
  ringTossGroup.add(rtHeader);

  // Marquee bulbs along awning front fascia
  for (let i = 0; i < 15; i += 1) {
    const t = i / 14;
    const bx = (t - 0.5) * (boothW + 0.25);
    const bulb = new THREE.Mesh(
      bulbGeo,
      makeBulbMat(i % 2 === 0 ? bulbGoldColor : bulbRoseColor, 2.05)
    );
    bulb.scale.setScalar(0.85);
    bulb.position.set(bx, 3.34, boothD / 2 + 0.68);
    ringTossGroup.add(bulb);
    registerBulb(bulb, i * 0.42 + 1.1, 2.5, 2.05);
  }

  // Ring toss bottles / pegs on the counter
  const bottleColors = ['#e86f7c', '#6ec6c4', '#f6c667', '#9b8ce8', '#f59e6b'];
  const bottleBaseGeo = new THREE.CylinderGeometry(0.055, 0.075, 0.26, 10);
  const bottleNeckGeo = new THREE.CylinderGeometry(0.028, 0.048, 0.16, 10);
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 7; col += 1) {
      const mat = new THREE.MeshStandardMaterial({
        color: bottleColors[(row * 7 + col) % bottleColors.length],
        emissive: bottleColors[(row * 7 + col) % bottleColors.length],
        emissiveIntensity: 0.18,
        roughness: 0.25,
        metalness: 0.15,
      });
      const bottle = new THREE.Group();
      const bBody = new THREE.Mesh(bottleBaseGeo, mat);
      bBody.position.y = 0.13;
      const bNeck = new THREE.Mesh(bottleNeckGeo, mat);
      bNeck.position.y = 0.33;
      bottle.add(bBody, bNeck);
      bottle.position.set((col - 3) * 0.52, 1.18, 0.28 + row * 0.42);
      ringTossGroup.add(bottle);
    }
  }

  // Tossed rings (one resting on a bottle, a couple stacked on the counter)
  const ringGeo = new THREE.TorusGeometry(0.11, 0.02, 8, 20);
  const ringGoldMat = new THREE.MeshStandardMaterial({ color: '#ffd36b', roughness: 0.3, metalness: 0.55 });
  const ringRoseMat = new THREE.MeshStandardMaterial({ color: '#ff8da1', roughness: 0.4 });
  const ringMintMat = new THREE.MeshStandardMaterial({ color: '#78e0cc', roughness: 0.4 });

  const wonRing = new THREE.Mesh(ringGeo, ringGoldMat);
  wonRing.rotation.x = Math.PI / 2;
  wonRing.position.set(-0.52, 1.38, 0.28);
  ringTossGroup.add(wonRing);

  [
    [-2.05, 1.2, 0.85, ringRoseMat],
    [-1.92, 1.23, 0.78, ringGoldMat],
    [2.0, 1.2, 0.88, ringMintMat],
    [2.12, 1.22, 0.82, ringRoseMat],
  ].forEach(([rx, ry, rz, rMat]) => {
    const r = new THREE.Mesh(ringGeo, rMat);
    r.rotation.x = Math.PI / 2;
    r.position.set(rx, ry, rz);
    ringTossGroup.add(r);
  });

  // Back prize shelf + hero Teddy Bear + companion plush prizes
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(boothW - 0.5, 0.09, 0.65), woodWarmMat);
  shelf.position.set(0, 1.98, -boothD / 2 + 0.48);
  ringTossGroup.add(shelf);

  const heroBear = createTeddyBear('#b07244', '#d93f59');
  heroBear.scale.setScalar(1.25);
  heroBear.position.set(0, 2.02, -boothD / 2 + 0.5);
  ringTossGroup.add(heroBear);

  const bearLeft = createTeddyBear('#e4b891', '#67a6b0');
  bearLeft.scale.setScalar(0.88);
  bearLeft.position.set(-1.35, 2.02, -boothD / 2 + 0.5);
  bearLeft.rotation.y = 0.2;
  ringTossGroup.add(bearLeft);

  const bearRight = createTeddyBear('#8c6252', '#f2bd5b');
  bearRight.scale.setScalar(0.9);
  bearRight.position.set(1.38, 2.02, -boothD / 2 + 0.5);
  bearRight.rotation.y = -0.22;
  ringTossGroup.add(bearRight);

  // Cute pastel star plushies on outer sides
  const plushStarGeo = new THREE.OctahedronGeometry(0.24, 0);
  const starL = new THREE.Mesh(
    plushStarGeo,
    new THREE.MeshStandardMaterial({ color: '#ffd97a', roughness: 0.7, emissive: '#ffbe4f', emissiveIntensity: 0.16 })
  );
  starL.position.set(-2.1, 2.26, -boothD / 2 + 0.5);
  const starR = new THREE.Mesh(
    plushStarGeo,
    new THREE.MeshStandardMaterial({ color: '#ff9fb8', roughness: 0.7, emissive: '#ff7d9e', emissiveIntensity: 0.16 })
  );
  starR.position.set(2.1, 2.26, -boothD / 2 + 0.5);
  ringTossGroup.add(starL, starR);

  // Warm interior booth illumination
  const ringTossLight = new THREE.PointLight('#ffca82', 20, 12, 1.5);
  ringTossLight.position.set(0, 2.85, -2.1);
  world.add(ringTossLight);

  // ---------------------------------------------------------------------------
  // 5. Attraction #3: Rotating Ferris Wheel (x ≈ 12)
  // ---------------------------------------------------------------------------
  const ferrisGroup = new THREE.Group();
  ferrisGroup.position.set(12, 0, -6.5);
  world.add(ferrisGroup);

  const wheelRadius = 5.2;
  const hubHeight = 7.1;

  // Raised octagonal platform base (positioned cleanly behind the walking path)
  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(4.55, 4.85, 0.42, 16),
    new THREE.MeshStandardMaterial({ color: '#3b2833', roughness: 0.85 })
  );
  platform.position.y = 0.21;
  platform.receiveShadow = true;
  ferrisGroup.add(platform);

  const platformRim = new THREE.Mesh(
    new THREE.TorusGeometry(4.57, 0.08, 8, 40),
    brassMat
  );
  platformRim.rotation.x = Math.PI / 2;
  platformRim.position.y = 0.42;
  ferrisGroup.add(platformRim);

  // Sturdy paired A-frame support legs (front and back)
  const makeLeg = (start, end) => {
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.2, len, 10),
      creamTrimMat
    );
    leg.position.copy(start).add(end).multiplyScalar(0.5);
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    leg.castShadow = true;
    return leg;
  };

  [-1.05, 1.05].forEach((zOff) => {
    const hubPt = new THREE.Vector3(0, hubHeight, zOff);
    ferrisGroup.add(
      makeLeg(new THREE.Vector3(-3.3, 0.35, zOff * 1.18), hubPt),
      makeLeg(new THREE.Vector3(3.3, 0.35, zOff * 1.18), hubPt)
    );
  });

  // Rotating wheel assembly
  const wheelRotor = new THREE.Group();
  wheelRotor.position.set(0, hubHeight, 0);
  ferrisGroup.add(wheelRotor);

  // Hub axle & glowing golden star emblem
  const axle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 2.5, 16),
    brassMat
  );
  axle.rotation.x = Math.PI / 2;
  wheelRotor.add(axle);

  const hubDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 0.24, 24),
    new THREE.MeshStandardMaterial({
      color: '#521e33',
      roughness: 0.45,
      metalness: 0.4,
    })
  );
  hubDisc.rotation.x = Math.PI / 2;
  hubDisc.position.z = 0.85;
  wheelRotor.add(hubDisc);

  const hubStar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.52, 0.14, 12),
    makeBulbMat('#ffd97d', 1.8)
  );
  hubStar.rotation.x = Math.PI / 2;
  hubStar.position.z = 0.98;
  wheelRotor.add(hubStar);

  // Double outer rims + inner support rings
  [-0.58, 0.58].forEach((zOff) => {
    const outerRim = new THREE.Mesh(
      new THREE.TorusGeometry(wheelRadius, 0.11, 10, 48),
      creamTrimMat
    );
    outerRim.position.z = zOff;
    outerRim.castShadow = true;
    wheelRotor.add(outerRim);

    const innerRim = new THREE.Mesh(
      new THREE.TorusGeometry(wheelRadius * 0.62, 0.065, 8, 36),
      brassMat
    );
    innerRim.position.z = zOff;
    wheelRotor.add(innerRim);
  });

  // 12 radial spokes, twinkling rim bulbs, and upright-stabilized glowing gondolas
  const gondolaCount = 12;
  const gondolaPivots = [];
  const gondolaColors = ['#d95d79', '#f2b85c', '#5ca8a8', '#f2d9b8'];

  for (let i = 0; i < gondolaCount; i += 1) {
    const angle = (i / gondolaCount) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    // Spokes on front and back wheels
    [-0.58, 0.58].forEach((zOff) => {
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, wheelRadius, 6),
        brassMat
      );
      spoke.position.set((cos * wheelRadius) / 2, (sin * wheelRadius) / 2, zOff);
      spoke.rotation.z = angle - Math.PI / 2;
      wheelRotor.add(spoke);

      // Glowing rim bulb at each spoke junction
      const bulb = new THREE.Mesh(
        bulbGeo,
        makeBulbMat(i % 2 === 0 ? bulbGoldColor : bulbRoseColor, 2.2)
      );
      bulb.scale.setScalar(1.25);
      bulb.position.set(cos * wheelRadius, sin * wheelRadius, zOff + (zOff > 0 ? 0.12 : -0.12));
      wheelRotor.add(bulb);
      registerBulb(bulb, i * 0.52, 2.6, 2.2);
    });

    // Mid-bay rim bulbs for rich classic carnival silhouette
    const midAngle = angle + Math.PI / gondolaCount;
    const mb = new THREE.Mesh(
      bulbGeo,
      makeBulbMat(i % 2 === 0 ? bulbAmberColor : bulbGoldColor, 1.9)
    );
    mb.scale.setScalar(0.95);
    mb.position.set(
      Math.cos(midAngle) * wheelRadius,
      Math.sin(midAngle) * wheelRadius,
      0.7
    );
    wheelRotor.add(mb);
    registerBulb(mb, midAngle * 2, 3.0, 1.9);

    // Crossbar axle supporting the gondola
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 1.24, 8),
      ironMat
    );
    bar.rotation.x = Math.PI / 2;
    bar.position.set(cos * wheelRadius, sin * wheelRadius, 0);
    wheelRotor.add(bar);

    // Gondola pivot (counter-rotated each frame so it always hangs upright)
    const pivot = new THREE.Group();
    pivot.position.set(cos * wheelRadius, sin * wheelRadius, 0);
    wheelRotor.add(pivot);
    gondolaPivots.push(pivot);

    // Hanger arms dropping straight down from pivot
    const hangerL = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.58, 6), brassMat);
    hangerL.position.set(-0.32, -0.29, 0);
    const hangerR = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.58, 6), brassMat);
    hangerR.position.set(0.32, -0.29, 0);
    pivot.add(hangerL, hangerR);

    // Gondola cabin
    const cabinColor = gondolaColors[i % gondolaColors.length];
    const cabinMat = new THREE.MeshStandardMaterial({
      color: cabinColor,
      roughness: 0.42,
      metalness: 0.15,
    });
    const tub = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.44, 0.66), cabinMat);
    tub.position.y = -0.88;
    tub.castShadow = true;
    pivot.add(tub);

    // Warm glowing interior window block
    const glowCore = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.28, 0.54),
      new THREE.MeshStandardMaterial({
        color: '#ffe8b5',
        emissive: '#ffbc6b',
        emissiveIntensity: 1.55,
        roughness: 0.2,
      })
    );
    glowCore.position.y = -0.58;
    pivot.add(glowCore);

    // Tiny gondola canopy roof
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.1, 0.74), creamTrimMat);
    canopy.position.y = -0.4;
    pivot.add(canopy);
  }

  // Warm Ferris Wheel glow lights
  const ferrisLightMain = new THREE.PointLight('#ffd08a', 30, 24, 1.3);
  ferrisLightMain.position.set(12, 6.6, -2.5);
  world.add(ferrisLightMain);

  const ferrisLightRose = new THREE.PointLight('#ff9cb4', 15, 16, 1.45);
  ferrisLightRose.position.set(12, 3.0, -1.6);
  world.add(ferrisLightRose);

  // ---------------------------------------------------------------------------
  // 6. Vintage Lamp Posts & Twinkling Gold/Rose String Lights
  // ---------------------------------------------------------------------------
  const postXs = [-16.2, -6.3, 4.8, 17.8];
  const postTops = [];
  const postMat = ironMat;
  const globeMat = makeBulbMat('#ffdfa0', 2.2);

  postXs.forEach((px, idx) => {
    const post = new THREE.Group();
    post.position.set(px, 0, -2.05);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.55, 8), postMat);
    base.position.y = 0.275;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.85, 8), postMat);
    shaft.position.y = 2.45;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.18, 8), brassMat);
    neck.position.y = 4.42;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), globeMat);
    globe.position.y = 4.68;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.22, 8), postMat);
    cap.position.y = 4.92;

    post.add(base, shaft, neck, globe, cap);
    post.traverse((m) => {
      if (m.isMesh) m.castShadow = true;
    });
    world.add(post);

    postTops.push(new THREE.Vector3(px, 4.35, -2.05));

    // Soft local lamp pool light
    const lp = new THREE.PointLight('#ffc880', 9, 9.5, 1.8);
    lp.position.set(px, 4.3, -1.6);
    world.add(lp);

    registerBulb(globe, idx * 1.4, 1.5, 2.2);
  });

  // Helper to string warm-gold & rose catenary lights between two 3D points
  const wireMat = new THREE.LineBasicMaterial({ color: '#3b2b36' });
  const addStringLights = (start, end, sag = 0.9, bulbCount = 11, phaseOffset = 0) => {
    const mid = start.clone().add(end).multiplyScalar(0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const pts = curve.getPoints(28);
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    world.add(new THREE.Line(lineGeo, wireMat));

    for (let i = 1; i < bulbCount; i += 1) {
      const p = curve.getPoint(i / bulbCount);
      const isRose = (i + Math.round(phaseOffset)) % 3 === 0;
      const bulb = new THREE.Mesh(
        bulbGeo,
        makeBulbMat(isRose ? bulbRoseColor : bulbGoldColor, 2.1)
      );
      bulb.scale.setScalar(0.82);
      bulb.position.copy(p).add(new THREE.Vector3(0, -0.05, 0));
      world.add(bulb);
      registerBulb(bulb, i * 0.63 + phaseOffset, 1.9 + (i % 3) * 0.4, 2.1);
    }
  };

  // Connect lamp posts along the entire midway
  for (let i = 0; i < postTops.length - 1; i += 1) {
    addStringLights(postTops[i], postTops[i + 1], 0.95, 15, i * 2.1);
  }
  // Extra criss-cross festive string lights linking to booths & wheel base
  addStringLights(
    new THREE.Vector3(-12.2, 4.1, -2.05),
    new THREE.Vector3(-9.5, 3.3, -2.4),
    0.45,
    7,
    1.2
  );
  addStringLights(
    new THREE.Vector3(-6.3, 4.35, -2.05),
    new THREE.Vector3(-2.6, 3.5, -2.25),
    0.55,
    8,
    3.5
  );
  addStringLights(
    new THREE.Vector3(2.6, 3.5, -2.25),
    new THREE.Vector3(4.8, 4.35, -2.05),
    0.45,
    7,
    4.7
  );
  addStringLights(
    new THREE.Vector3(4.8, 4.35, -2.05),
    new THREE.Vector3(8.6, 5.0, -5.2),
    0.65,
    9,
    2.4
  );

  // ---------------------------------------------------------------------------
  // 7. Night Sky Stars & Subtle NYE Sparkle Particles
  // ---------------------------------------------------------------------------
  const starCount = 420;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const cWarm = new THREE.Color('#ffe7bd');
  const cCool = new THREE.Color('#d7e2ff');
  const cRose = new THREE.Color('#ffc4d2');

  for (let i = 0; i < starCount; i += 1) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    const radius = 52 + Math.random() * 28;
    starPositions[i * 3] = Math.cos(theta) * Math.sin(phi) * radius;
    starPositions[i * 3 + 1] = Math.cos(phi) * radius + 4;
    starPositions[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * radius - 10;

    const pick = i % 5 === 0 ? cRose : i % 2 === 0 ? cWarm : cCool;
    starColors[i * 3] = pick.r;
    starColors[i * 3 + 1] = pick.g;
    starColors[i * 3 + 2] = pick.b;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.42,
    map: createGlowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)'),
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  world.add(stars);

  // Floating warm golden NYE sparkle dust drifting around the midway
  const sparkleCount = 130;
  const sparklePositions = new Float32Array(sparkleCount * 3);
  const sparkleSeeds = new Float32Array(sparkleCount);
  const sparkleColors = new Float32Array(sparkleCount * 3);

  for (let i = 0; i < sparkleCount; i += 1) {
    sparklePositions[i * 3] = -18 + Math.random() * 38;
    sparklePositions[i * 3 + 1] = 0.9 + Math.random() * 9.5;
    sparklePositions[i * 3 + 2] = -7.5 + Math.random() * 10.5;
    sparkleSeeds[i] = Math.random() * Math.PI * 2;
    const c = i % 3 === 0 ? cRose : cWarm;
    sparkleColors[i * 3] = c.r;
    sparkleColors[i * 3 + 1] = c.g;
    sparkleColors[i * 3 + 2] = c.b;
  }

  const sparkleGeo = new THREE.BufferGeometry();
  sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3));
  sparkleGeo.setAttribute('color', new THREE.BufferAttribute(sparkleColors, 3));
  const sparkleMat = new THREE.PointsMaterial({
    size: 0.28,
    map: createGlowTexture('rgba(255,228,162,0.95)', 'rgba(255,140,120,0)'),
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparkles = new THREE.Points(sparkleGeo, sparkleMat);
  world.add(sparkles);

  // Gentle miniature NYE sky sparkle bursts high behind the Ferris wheel
  const burstGroup = new THREE.Group();
  burstGroup.position.set(14.5, 13.8, -14.5);
  world.add(burstGroup);

  const bursts = [
    { origin: new THREE.Vector3(-4.5, 1.2, -2), color: '#ffd97d', period: 6.4, offset: 0.5 },
    { origin: new THREE.Vector3(2.8, 2.1, -1.5), color: '#ff9fb8', period: 7.2, offset: 3.1 },
    { origin: new THREE.Vector3(-0.8, 3.2, -3.5), color: '#ffe8b8', period: 8.1, offset: 5.2 },
  ].map((cfg) => {
    const count = 42;
    const dirs = [];
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const e = (Math.random() - 0.5) * Math.PI;
      const speed = 0.7 + Math.random() * 1.4;
      dirs.push(
        new THREE.Vector3(
          Math.cos(a) * Math.cos(e) * speed,
          Math.sin(e) * speed,
          Math.sin(a) * Math.cos(e) * speed
        )
      );
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.34,
      color: cfg.color,
      map: createGlowTexture('rgba(255,245,220,1)', 'rgba(255,160,120,0)'),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const points = new THREE.Points(geo, mat);
    points.position.copy(cfg.origin);
    burstGroup.add(points);
    return { ...cfg, dirs, geo, mat };
  });

  // ---------------------------------------------------------------------------
  // Animation updater
  // ---------------------------------------------------------------------------
  let wheelAngle = 0;

  function updateWorld(time, delta = 0.016) {
    // Smooth romantic Ferris wheel rotation
    wheelAngle += delta * 0.24;
    wheelRotor.rotation.z = wheelAngle;

    // Counter-rotate every gondola pivot so gondolas remain strictly upright
    for (let i = 0; i < gondolaPivots.length; i += 1) {
      gondolaPivots[i].rotation.z = -wheelAngle;
    }

    // Gentle twinkling string lights & marquee bulbs
    for (let i = 0; i < twinkleBulbs.length; i += 1) {
      const entry = twinkleBulbs[i];
      const wave =
        0.82 +
        0.24 * Math.sin(time * entry.speed + entry.phase) +
        0.1 * Math.sin(time * entry.speed * 1.7 + entry.phase * 0.5);
      entry.mesh.material.emissiveIntensity = entry.baseIntensity * wave;
    }

    // Subtle drifting NYE sparkles
    const spAttr = sparkleGeo.getAttribute('position');
    for (let i = 0; i < sparkleCount; i += 1) {
      const s = sparkleSeeds[i];
      spAttr.array[i * 3 + 1] += Math.sin(time * 0.8 + s) * delta * 0.14;
      spAttr.array[i * 3] += Math.cos(time * 0.35 + s * 1.3) * delta * 0.08;
    }
    spAttr.needsUpdate = true;
    starMat.opacity = 0.82 + Math.sin(time * 0.9) * 0.12;

    // Soft distant sky sparkle bursts
    for (let b = 0; b < bursts.length; b += 1) {
      const burst = bursts[b];
      const localT = (time + burst.offset) % burst.period;
      const life = 2.6;
      if (localT < life) {
        const p = localT / life;
        const easeOut = 1 - Math.pow(1 - p, 2.6);
        const attr = burst.geo.getAttribute('position');
        for (let i = 0; i < burst.dirs.length; i += 1) {
          const d = burst.dirs[i];
          attr.array[i * 3] = d.x * easeOut * 1.8;
          attr.array[i * 3 + 1] = d.y * easeOut * 1.8 - p * p * 0.85;
          attr.array[i * 3 + 2] = d.z * easeOut * 1.8;
        }
        attr.needsUpdate = true;
        burst.mat.opacity = Math.max(0, (1 - p) * 0.82);
      } else {
        burst.mat.opacity = 0;
      }
    }
  }

  return {
    group: world,
    updateWorld,
    ferrisWheelCenter: new THREE.Vector3(12, hubHeight, -6.5),
  };
}
