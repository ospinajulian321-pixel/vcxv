(() => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0a12);
  scene.fog = new THREE.FogExp2(0x0a0a12, 0.002);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    2500
  );
  camera.position.set(0, 120, 300);

  const renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById("chapelCanvas"),
    antialias: true,
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.minDistance = 50;
  controls.maxDistance = 500;
  controls.target.set(0, 70, 0);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xfff8dc, 1.2);
  sunLight.position.set(200, 400, 150);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.left = -150;
  sunLight.shadow.camera.right = 150;
  sunLight.shadow.camera.top = 150;
  sunLight.shadow.camera.bottom = -150;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 600;
  scene.add(sunLight);

  const groundGeo = new THREE.PlaneGeometry(2000, 2000);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x2e2a28, roughness: 1 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const stoneMaterial = new THREE.MeshStandardMaterial({
    color: 0x8a8a8a,
    roughness: 0.9,
    metalness: 0.15,
  });
  const woodMaterial = new THREE.MeshStandardMaterial({
    color: 0x5b3a29,
    roughness: 0.75,
    metalness: 0.05,
  });
  const glassMaterial = new THREE.MeshStandardMaterial({
    color: 0x7cc4ff,
    opacity: 0.5,
    transparent: true,
  });
  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    emissive: 0x552a00,
    metalness: 0.85,
  });

  const chapelGroup = new THREE.Group();
  scene.add(chapelGroup);

  let donationCount = 0;
  const maxDonations = 100;

  function createChapelPiece(stage) {
    let mesh;
    if (stage <= 15) {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(55, 15, 55), stoneMaterial);
      mesh.position.set(0, 7.5, 0);
    } else if (stage <= 50) {
      const length = 50;
      const height = 25;
      const thickness = 6;
      const geometry = new THREE.BoxGeometry(length, height, thickness);
      mesh = new THREE.Mesh(geometry, stoneMaterial);
      const segment = (stage - 15) % 12;
      const wallIndex = Math.floor((stage - 15) / 12);

      const positions = [
        [0, height / 2 + 15, length / 2],
        [length / 2, height / 2 + 15, 0],
        [0, height / 2 + 15, -length / 2],
        [-length / 2, height / 2 + 15, 0],
      ];

      const rotations = [0, Math.PI / 2, 0, Math.PI / 2];

      mesh.position.set(
        positions[wallIndex][0] + segment * Math.cos(wallIndex * Math.PI / 2),
        positions[wallIndex][1],
        positions[wallIndex][2] + segment * Math.sin(wallIndex * Math.PI / 2)
      );
      mesh.rotation.y = rotations[wallIndex];
    } else if (stage <= 75) {
      const angle = (stage - 51) * Math.PI / 12;
      mesh = new THREE.Mesh(new THREE.ConeGeometry(30, 30, 4), woodMaterial);
      mesh.position.set(0, 45, 0);
      mesh.rotation.y = angle;
    } else if (stage <= 90) {
      const angle = (stage - 76) * (Math.PI / 8);
      mesh = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 24), glassMaterial);
      mesh.position.set(
        20 * Math.cos(angle),
        30 + Math.random() * 15,
        20 * Math.sin(angle)
      );
    } else {
      mesh = new THREE.Mesh(new THREE.TorusKnotGeometry(7, 1.4, 150, 20), goldMaterial);
      mesh.position.set(0, 60 + (stage - 90) * 3, 0);
      mesh.scale.setScalar(1 + (stage - 90) * 0.05);
    }
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    return mesh;
  }

  function addChapelPiece(stage) {
    if (stage > maxDonations) return;

    const piece = createChapelPiece(stage);
    chapelGroup.add(piece);

    gsap.fromTo(
      piece.scale,
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 1, z: 1, duration: 1.3, ease: "back.out(3)" }
    );
    gsap.from(piece.position, {
      y: piece.position.y - 30,
      duration: 1.3,
      ease: "sine.out",
    });
  }

  const particlesCount = 300;
  const posArray = new Float32Array(particlesCount * 3);
  for (let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 150;
    if (i % 3 === 1) posArray[i] = Math.random() * 50 + 20;
  }
  const particlesGeometry = new THREE.BufferGeometry();
  particlesGeometry.setAttribute("position", new THREE.BufferAttribute(posArray, 3));

  const particlesMaterial = new THREE.PointsMaterial({
    color: 0xffd700,
    size: 1.7,
    transparent: true,
    opacity: 0.8,
  });

  const particles = new THREE.Points(particlesGeometry, particlesMaterial);
  particles.visible = false;
  scene.add(particles);

  const donateBtn = document.getElementById("donateBtn");
  const progressValue = document.getElementById("progressValue");

  donateBtn.addEventListener("click", () => {
    if (donationCount >= maxDonations) return;

    donationCount++;
    addChapelPiece(donationCount);
    progressValue.textContent = `${donationCount} / ${maxDonations}`;

    if (donationCount >= Math.floor(maxDonations / 2)) {
      gsap.to(ambientLight, { intensity: 1.2, duration: 2 });
      gsap.to(sunLight, { intensity: 1.4, duration: 2 });
      particles.visible = true;
      gsap.to(particles.material, { opacity: 1, duration: 2 });
    }

    if (donationCount === maxDonations) {
      donateBtn.textContent = "✨ ¡Capilla Completa!";
      gsap.to(ambientLight, { intensity: 2, duration: 3 });
      gsap.to(sunLight.color, { r: 1, g: 0.9, b: 0.6, duration: 3 });
      gsap.to(chapelGroup.rotation, {
        y: "+=" + Math.PI * 2,
        duration: 8,
        ease: "power2.inOut",
      });
    }
  });

  function animate() {
    requestAnimationFrame(animate);
    controls.update();

    const positions = particles.geometry.attributes.position.array;
    for (let i = 1; i < positions.length; i += 3) {
      positions[i] += 0.008 * (Math.sin(i) + 1);
      if (positions[i] > 70) positions[i] = 20;
    }
    particles.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate();
})();
