import * as THREE from 'three';

/**
 * Helper to create a stylized face (eyes with sparkle highlights, rosy cheeks, gentle smile).
 */
function addStylizedFace(headGroup, skinMat) {
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1e1620', roughness: 0.2 });
  const highlightMat = new THREE.MeshBasicMaterial({ color: '#fff8f0' });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: '#e89598',
    roughness: 0.7,
    transparent: true,
    opacity: 0.48,
  });

  // Eyes facing +X in local character space
  const eyeGeo = new THREE.SphereGeometry(0.028, 10, 10);
  const hlGeo = new THREE.SphereGeometry(0.01, 8, 8);
  [-0.082, 0.082].forEach((zOff) => {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(0.205, 0.015, zOff);
    const hl = new THREE.Mesh(hlGeo, highlightMat);
    hl.position.set(0.228, 0.024, zOff - 0.008);
    headGroup.add(eye, hl);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), cheekMat);
    cheek.scale.set(0.45, 0.72, 1);
    cheek.position.set(0.195, -0.042, zOff * 1.45);
    headGroup.add(cheek);
  });

  // Subtle nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), skinMat);
  nose.position.set(0.23, -0.015, 0);
  headGroup.add(nose);

  // Warm gentle smile arc
  const smileGeo = new THREE.TorusGeometry(0.042, 0.009, 6, 14, Math.PI * 0.72);
  const smile = new THREE.Mesh(smileGeo, eyeMat);
  smile.position.set(0.208, -0.068, 0);
  smile.rotation.y = Math.PI / 2;
  smile.rotation.z = Math.PI + Math.PI * 0.14;
  headGroup.add(smile);
}

/**
 * Helper to orient and stretch a connecting limb segment cleanly between two local 3D points.
 */
function alignSegmentBetween(mesh, start, end, upAxis = new THREE.Vector3(0, 1, 0)) {
  const dir = new THREE.Vector3().subVectors(end, start);
  const length = Math.max(0.001, dir.length());
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.scale.set(1, length, 1);
  mesh.quaternion.setFromUnitVectors(upAxis, dir.normalize());
}

/**
 * Builds the boy character (leading, wearing a tailored twilight-navy winter coat & warm scarf).
 * Faces +X in local space.
 */
function createBoyCharacter() {
  const root = new THREE.Group();
  root.name = 'boy';

  const skinMat = new THREE.MeshStandardMaterial({ color: '#f1c7a8', roughness: 0.65 });
  const coatMat = new THREE.MeshStandardMaterial({ color: '#2b3957', roughness: 0.78 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: '#b54552', roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#23202a', roughness: 0.88 });
  const bootMat = new THREE.MeshStandardMaterial({ color: '#4a2f23', roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#2c1e1a', roughness: 0.82 });
  const buttonMat = new THREE.MeshStandardMaterial({ color: '#e6ba6b', roughness: 0.35, metalness: 0.6 });

  // Torso pivot (for gentle lean & breathing bob)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.78, 0);
  root.add(torsoPivot);

  // Coat body
  const coatBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.25, 0.74, 16),
    coatMat
  );
  coatBody.position.y = 0.33;
  coatBody.scale.set(0.84, 1, 1.06);
  torsoPivot.add(coatBody);

  // Brass coat buttons facing +X
  [0.44, 0.31, 0.18].forEach((by) => {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), buttonMat);
    btn.position.set(0.19, by, 0);
    torsoPivot.add(btn);
  });

  // Cozy knit scarf around collar
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.056, 10, 20), scarfMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 0.69;
  torsoPivot.add(scarfRing);

  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.07), scarfMat);
  scarfTail.position.set(0.13, 0.52, -0.09);
  scarfTail.rotation.z = -0.2;
  torsoPivot.add(scarfTail);

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.96, 0);
  torsoPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.228, 22, 18), skinMat);
  headGroup.add(head);

  // Styled layered dark hair
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.set(-0.02, 0.03, 0);
  hairCap.rotation.z = 0.22;
  headGroup.add(hairCap);

  const hairTuft = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), hairMat);
  hairTuft.scale.set(1.2, 0.72, 1.45);
  hairTuft.position.set(0.09, 0.19, 0.01);
  headGroup.add(hairTuft);

  addStylizedFace(headGroup, skinMat);

  // Head world-projection anchor sitting cleanly above his crown
  const headAnchor = new THREE.Object3D();
  headAnchor.position.set(0, 0.44, 0);
  headGroup.add(headAnchor);

  // Articulated legs
  const makeLeg = (zOff) => {
    const hip = new THREE.Group();
    hip.position.set(0, 0.78, zOff);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.66, 12), pantsMat);
    thigh.position.y = -0.33;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.12), bootMat);
    boot.position.set(0.04, -0.71, 0);
    hip.add(thigh, boot);
    root.add(hip);
    return hip;
  };
  const hipL = makeLeg(-0.105);
  const hipR = makeLeg(0.105);

  // Outer swinging arm (left side, -Z, facing away from girl)
  const outerShoulder = new THREE.Group();
  outerShoulder.position.set(0, 0.59, -0.22);
  const outerSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.38, 6, 10), coatMat);
  outerSleeve.position.y = -0.22;
  const outerHand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), skinMat);
  outerHand.position.y = -0.45;
  outerShoulder.add(outerSleeve, outerHand);
  torsoPivot.add(outerShoulder);

  // Inner shoulder anchor (+Z side, closer to the girl)
  const innerShoulderAnchor = new THREE.Object3D();
  innerShoulderAnchor.position.set(0, 0.59, 0.22);
  torsoPivot.add(innerShoulderAnchor);

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return {
    root,
    torsoPivot,
    headGroup,
    headAnchor,
    hipL,
    hipR,
    outerShoulder,
    innerShoulderAnchor,
    coatMat,
    skinMat,
  };
}

/**
 * Builds the girl character (trailing slightly, wearing a warm cream/rose winter peacoat).
 * Faces +X in local space.
 */
function createGirlCharacter() {
  const root = new THREE.Group();
  root.name = 'girl';

  const skinMat = new THREE.MeshStandardMaterial({ color: '#f5ccb0', roughness: 0.62 });
  const coatMat = new THREE.MeshStandardMaterial({ color: '#d8919e', roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#f7e7d3', roughness: 0.85 });
  const tightsMat = new THREE.MeshStandardMaterial({ color: '#352530', roughness: 0.88 });
  const bootMat = new THREE.MeshStandardMaterial({ color: '#5c382c', roughness: 0.58 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#3b241e', roughness: 0.76 });
  const clipMat = new THREE.MeshStandardMaterial({ color: '#ffd372', roughness: 0.3, metalness: 0.55 });

  // Torso pivot
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.72, 0);
  root.add(torsoPivot);

  // Flared winter peacoat body
  const coatBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.285, 0.72, 18),
    coatMat
  );
  coatBody.position.y = 0.31;
  coatBody.scale.set(0.86, 1, 1.05);
  torsoPivot.add(coatBody);

  // Soft cream coat hem trim
  const hemTrim = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.025, 8, 22), trimMat);
  hemTrim.rotation.x = Math.PI / 2;
  hemTrim.scale.set(0.88, 1.04, 1);
  hemTrim.position.y = -0.02;
  torsoPivot.add(hemTrim);

  // Warm cream knit scarf
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.056, 10, 20), trimMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 0.65;
  torsoPivot.add(scarfRing);

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.9, 0);
  torsoPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.214, 22, 18), skinMat);
  headGroup.add(head);

  // Long wavy chestnut hair
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.228, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.6),
    hairMat
  );
  hairTop.position.set(-0.025, 0.02, 0);
  hairTop.rotation.z = 0.16;
  headGroup.add(hairTop);

  const hairBack = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.26, 8, 14), hairMat);
  hairBack.position.set(-0.14, -0.14, 0);
  hairBack.scale.set(0.76, 1, 1.32);
  hairBack.rotation.z = -0.16;
  headGroup.add(hairBack);

  // Subtle golden New Year's hairclip
  const hairClip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.022, 0.085), clipMat);
  hairClip.position.set(0.06, 0.125, 0.195);
  hairClip.rotation.y = 0.45;
  headGroup.add(hairClip);

  addStylizedFace(headGroup, skinMat);

  // Articulated legs
  const makeLeg = (zOff) => {
    const hip = new THREE.Group();
    hip.position.set(0, 0.72, zOff);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.6, 12), tightsMat);
    leg.position.y = -0.3;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.11), bootMat);
    boot.position.set(0.03, -0.65, 0);
    hip.add(leg, boot);
    root.add(hip);
    return hip;
  };
  const hipL = makeLeg(-0.095);
  const hipR = makeLeg(0.095);

  // Outer swinging arm (right side, +Z, away from boy)
  const outerShoulder = new THREE.Group();
  outerShoulder.position.set(0, 0.55, 0.205);
  const outerSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.34, 6, 10), coatMat);
  outerSleeve.position.y = -0.2;
  const outerHand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), skinMat);
  outerHand.position.y = -0.4;
  outerShoulder.add(outerSleeve, outerHand);
  torsoPivot.add(outerShoulder);

  // Inner shoulder anchor (-Z side, reaching forward toward the boy)
  const innerShoulderAnchor = new THREE.Object3D();
  innerShoulderAnchor.position.set(0, 0.55, -0.205);
  torsoPivot.add(innerShoulderAnchor);

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return {
    root,
    torsoPivot,
    headGroup,
    hipL,
    hipR,
    outerShoulder,
    innerShoulderAnchor,
    coatMat,
    skinMat,
  };
}

/**
 * Creates the couple holding hands with a dynamically linked arm segment
 * so their hands never detach during walking, bobbing, leaning, or breathing.
 */
export function createCharacters(scene) {
  const coupleGroup = new THREE.Group();
  coupleGroup.name = 'couple';
  // Walk smoothly along the glowing midway in front of the attractions
  coupleGroup.position.set(-14.2, 0, 0.65);
  scene.add(coupleGroup);

  const boy = createBoyCharacter();
  // Boy leads ahead (+X), slightly closer to back (-Z) so his inner arm (+Z) meets hers (-Z)
  boy.root.position.set(0.42, 0, -0.26);
  coupleGroup.add(boy.root);

  const girl = createGirlCharacter();
  // Girl trails slightly behind (-X) and closer to viewer (+Z)
  girl.root.position.set(-0.46, 0, 0.26);
  coupleGroup.add(girl.root);

  // Connecting arm segments (sleeve cylinders scaled dynamically between inner shoulders and shared hand clasp)
  const unitCylGeo = new THREE.CylinderGeometry(0.048, 0.052, 1, 10);
  const boyLinkArm = new THREE.Mesh(unitCylGeo, boy.coatMat);
  boyLinkArm.castShadow = true;
  const girlLinkArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.048, 1, 10),
    girl.coatMat
  );
  girlLinkArm.castShadow = true;
  coupleGroup.add(boyLinkArm, girlLinkArm);

  // Shared hand-clasp cluster right between them
  const handClasp = new THREE.Group();
  const boyClaspHand = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 12), boy.skinMat);
  boyClaspHand.position.set(0.024, 0, -0.022);
  const girlClaspHand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), girl.skinMat);
  girlClaspHand.position.set(-0.024, -0.01, 0.022);
  handClasp.add(boyClaspHand, girlClaspHand);
  handClasp.traverse((m) => {
    if (m.isMesh) m.castShadow = true;
  });
  coupleGroup.add(handClasp);

  // Reusable scratch vectors to avoid per-frame allocations
  const boyShoulderWorld = new THREE.Vector3();
  const girlShoulderWorld = new THREE.Vector3();
  const boyShoulderLocal = new THREE.Vector3();
  const girlShoulderLocal = new THREE.Vector3();
  const claspLocal = new THREE.Vector3();

  let walkBlend = 0;

  function updateAnimation(time, isWalking, delta = 0.016) {
    const targetBlend = isWalking ? 1 : 0;
    walkBlend += (targetBlend - walkBlend) * Math.min(1, delta * 6.5);

    const strideFreq = 6.2;
    const phase = time * strideFreq;

    // Gentle idle breathing
    const boyBreath = Math.sin(time * 2.1) * 0.016;
    const girlBreath = Math.sin(time * 2.1 + 0.9) * 0.014;

    // Walk bobbing
    const boyBob = Math.abs(Math.sin(phase)) * 0.068 * walkBlend;
    const girlBob = Math.abs(Math.sin(phase + 0.7)) * 0.062 * walkBlend;

    // Subtle pulling lean: boy leans forward (+X -> negative Z rot), girl leans playfully back (+Z rot)
    const boyLean = -(0.16 * walkBlend + 0.03 * (1 - walkBlend)) + Math.sin(phase * 2) * 0.015 * walkBlend;
    const girlLean = (0.14 * walkBlend + 0.025 * (1 - walkBlend)) - Math.sin(phase * 2 + 0.5) * 0.014 * walkBlend;

    // Boy posture & legs
    boy.torsoPivot.position.y = 0.78 + boyBob + boyBreath;
    boy.torsoPivot.rotation.z = boyLean;
    boy.headGroup.rotation.z = -boyLean * 0.65;
    // Gently turn his head slightly toward her when paused, look forward when walking
    boy.headGroup.rotation.y = (1 - walkBlend) * -0.45 + Math.sin(time * 1.1) * 0.06 * (1 - walkBlend);

    const boySwing = Math.sin(phase) * 0.56 * walkBlend;
    boy.hipL.rotation.z = boySwing;
    boy.hipR.rotation.z = -boySwing;
    boy.outerShoulder.rotation.z = -boySwing * 0.75 + Math.sin(time * 1.8) * 0.03;

    // Girl posture & legs (slightly offset phase so gait feels natural & lively)
    girl.torsoPivot.position.y = 0.72 + girlBob + girlBreath;
    girl.torsoPivot.rotation.z = girlLean;
    girl.headGroup.rotation.z = -girlLean * 0.55;
    girl.headGroup.rotation.y = (1 - walkBlend) * 0.25 + Math.sin(time * 1.2 + 1) * 0.07 * (1 - walkBlend);

    const girlSwing = Math.sin(phase + 0.65) * 0.52 * walkBlend;
    girl.hipL.rotation.z = girlSwing;
    girl.hipR.rotation.z = -girlSwing;
    girl.outerShoulder.rotation.z = -girlSwing * 0.7 + Math.sin(time * 1.8 + 0.6) * 0.035;

    // Update subtle body yaw so when stopped they angle warmly toward each other & the glowing attraction
    boy.root.rotation.y = (1 - walkBlend) * -0.28;
    girl.root.rotation.y = (1 - walkBlend) * 0.14;

    // Keep the holding-hands arm link locked smoothly between their real inner shoulders
    coupleGroup.updateMatrixWorld(true);
    boy.innerShoulderAnchor.getWorldPosition(boyShoulderWorld);
    girl.innerShoulderAnchor.getWorldPosition(girlShoulderWorld);

    boyShoulderLocal.copy(boyShoulderWorld);
    coupleGroup.worldToLocal(boyShoulderLocal);

    girlShoulderLocal.copy(girlShoulderWorld);
    coupleGroup.worldToLocal(girlShoulderLocal);

    // Clasp point hangs comfortably below the midpoint of their shoulders with a soft sway
    claspLocal.addVectors(boyShoulderLocal, girlShoulderLocal).multiplyScalar(0.5);
    claspLocal.y = Math.min(boyShoulderLocal.y, girlShoulderLocal.y) - 0.34;
    claspLocal.x += Math.sin(phase) * 0.04 * walkBlend + 0.03 * walkBlend;
    claspLocal.z += Math.sin(time * 1.7) * 0.015;

    handClasp.position.copy(claspLocal);
    alignSegmentBetween(boyLinkArm, boyShoulderLocal, claspLocal);
    alignSegmentBetween(girlLinkArm, girlShoulderLocal, claspLocal);
  }

  function setPositionX(x) {
    coupleGroup.position.x = x;
  }

  function getPositionX() {
    return coupleGroup.position.x;
  }

  function getMidpoint(target = new THREE.Vector3()) {
    return target.set(coupleGroup.position.x, 1.35, coupleGroup.position.z);
  }

  function getBoyHeadWorldPosition(target = new THREE.Vector3()) {
    boy.headAnchor.getWorldPosition(target);
    return target;
  }

  // Initialize first frame pose immediately
  updateAnimation(0, false, 0.016);

  return {
    group: coupleGroup,
    boy,
    girl,
    updateAnimation,
    setPositionX,
    getPositionX,
    getMidpoint,
    getBoyHeadWorldPosition,
  };
}
