import * as THREE from 'three';
import Stats from 'three/addons/libs/stats.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { Octree } from 'three/addons/math/Octree.js';
import { OctreeHelper } from 'three/addons/helpers/OctreeHelper.js';
import { Capsule } from 'three/addons/math/Capsule.js';
import { GUI } from 'three/addons/libs/lil-gui.module.min.js';

// === Clock, Scene & Camera ===
const clock = new THREE.Clock();
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x88ccee);
scene.fog = new THREE.Fog(0x88ccee, 0, 50);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.rotation.order = 'YXZ';

// === Lights ===
const fillLight1 = new THREE.HemisphereLight(0x8dc1de, 0x00668d, 1.5);
fillLight1.position.set(2, 1, 1);
scene.add(fillLight1);

const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5);
directionalLight.position.set(-5, 25, -1);
directionalLight.castShadow = true;
scene.add(directionalLight);

// === Renderer ===
const container = document.getElementById('container');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setAnimationLoop(animate);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
container.appendChild(renderer.domElement);

// === Stats ===
const stats = new Stats();
stats.domElement.style.position = 'absolute';
stats.domElement.style.top = '0px';
container.appendChild(stats.domElement);

// === Ocultar información original del HTML ===
const originalInfo = document.getElementById('info');
if (originalInfo) {
  originalInfo.style.display = 'none';
}

// === Texto Flotante Sin Cuadro ===
const floatingText = document.createElement('div');
floatingText.style.position = 'fixed';
floatingText.style.top = '20px';
floatingText.style.left = '50%';
floatingText.style.transform = 'translateX(-50%)';
floatingText.style.color = '#ffffff'; // Blanco puro
floatingText.style.fontFamily = 'Arial, sans-serif';
floatingText.style.fontSize = '14px';
floatingText.style.fontWeight = 'bold';
floatingText.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
floatingText.style.zIndex = '1000';
floatingText.style.textAlign = 'center';
floatingText.style.lineHeight = '1.4';
container.appendChild(floatingText);

const trashCounter = document.createElement('div');
trashCounter.id = 'trashCounter';
trashCounter.textContent = 'Basura recolectada: 0';
trashCounter.style.marginBottom = '6px';
trashCounter.style.fontSize = '14px';
floatingText.appendChild(trashCounter);

const levelDisplay = document.createElement('div');
levelDisplay.id = 'levelDisplay';
levelDisplay.textContent = 'Nivel: 1/3';
levelDisplay.style.fontSize = '18px';
levelDisplay.style.marginBottom = '6px';
levelDisplay.style.color = '#ffffff'; // Blanco
levelDisplay.style.fontWeight = 'bold';
floatingText.appendChild(levelDisplay);

const scoreDisplay = document.createElement('div');
scoreDisplay.id = 'scoreDisplay';
scoreDisplay.textContent = 'Puntuación: 0';
scoreDisplay.style.fontSize = '18px';
scoreDisplay.style.marginBottom = '8px';
scoreDisplay.style.color = '#ffffff'; // Blanco
scoreDisplay.style.fontWeight = 'bold';
floatingText.appendChild(scoreDisplay);


// Agregar instrucciones de control
const controlInstructions = document.createElement('div');
controlInstructions.style.fontSize = '9px';
controlInstructions.style.color = '#ffffff'; // Blanco
controlInstructions.style.marginBottom = '8px';
controlInstructions.style.lineHeight = '1.3';
controlInstructions.innerHTML = `
  <div style="margin-bottom: 2px;">RATÓN para mirar alrededor.</div>
  <div style="margin-bottom: 2px;">WASD para moverse y ESPACIO para saltar.</div>
  <div>3 y ESPACIO para recoger basura.</div>
`;
floatingText.appendChild(controlInstructions);

// Separador visual
const separator = document.createElement('div');
separator.style.height = '1px';
separator.style.background = 'linear-gradient(90deg, transparent, #4a90e2, transparent)';
separator.style.margin = '6px 0';
floatingText.appendChild(separator);

const instructionText = document.createElement('div');
instructionText.id = 'instructionText';
instructionText.textContent = 'Presiona 3 cerca de la basura para recogerla';
instructionText.style.fontSize = '12px';
instructionText.style.opacity = '0.9';
instructionText.style.color = '#ffffff'; // Blanco
instructionText.style.fontWeight = 'bold';
instructionText.style.marginTop = '3px';
floatingText.appendChild(instructionText);

// Agregar estilos CSS para la animación de pulso
const style = document.createElement('style');
style.textContent = `
  @keyframes pulse {
    0% { 
      opacity: 1; 
      transform: scale(1);
    }
    50% { 
      opacity: 0.7; 
      transform: scale(1.05);
    }
    100% { 
      opacity: 1; 
      transform: scale(1);
    }
  }
`;
document.head.appendChild(style);

// === Botón Flotante en Footer ===
const footerButton = document.createElement('button');
footerButton.id = 'advanceLevelButton';
footerButton.textContent = 'Si quieres puedes avanzar de nivel';
footerButton.style.position = 'fixed';
footerButton.style.bottom = '20px';
footerButton.style.left = '50%';
footerButton.style.transform = 'translateX(-50%)';
footerButton.style.padding = '15px 30px';
footerButton.style.fontSize = '16px';
footerButton.style.fontWeight = 'bold';
footerButton.style.color = 'white';
footerButton.style.background = 'linear-gradient(135deg, #4a90e2 0%, #87ceeb 100%)'; // Azul brillante a azul cielo
footerButton.style.border = 'none';
footerButton.style.borderRadius = '25px';
footerButton.style.cursor = 'pointer';
footerButton.style.boxShadow = '0 4px 15px rgba(76, 175, 80, 0.4)';
footerButton.style.zIndex = '2000';
footerButton.style.fontFamily = 'Arial, sans-serif';
footerButton.style.transition = 'all 0.3s ease';
footerButton.style.display = 'none'; // Oculto inicialmente
footerButton.style.animation = 'float 2s ease-in-out infinite';

// Agregar estilos para la animación flotante
const floatStyle = document.createElement('style');
floatStyle.textContent = `
  @keyframes float {
    0% { 
      transform: translateX(-50%) translateY(0px);
    }
    50% { 
      transform: translateX(-50%) translateY(-10px);
    }
    100% { 
      transform: translateX(-50%) translateY(0px);
    }
  }
  
  #advanceLevelButton:hover {
    background: linear-gradient(135deg, #2a5298 0%, #4a90e2 100%);
    transform: translateX(-50%) scale(1.05);
    box-shadow: 0 6px 20px rgba(74, 144, 226, 0.6);
  }
`;
document.head.appendChild(floatStyle);

// Agregar evento click al botón
footerButton.addEventListener('click', () => {
  if (currentLevel < maxLevels) {
    advanceToNextLevel();
  } else if (currentLevel === maxLevels) {
    // Nivel 3 - Finalizar jugada
    finalizeGame();
  }
});

// Agregar el botón al contenedor
container.appendChild(footerButton);

// === Físicas ===
const GRAVITY = 30;
const STEPS_PER_FRAME = 5;

// === Player (más pequeño aún) ===
const worldOctree = new Octree();
const playerCollider = new Capsule(
  new THREE.Vector3(0, 0.0, 0), // Empezar desde el nivel de la malla amarilla
  new THREE.Vector3(0, 0.3, 0), // Altura normal
  0.07
);
const playerVelocity = new THREE.Vector3();
const playerDirection = new THREE.Vector3();
let playerOnFloor = false;
let mouseTime = 0;
const keyStates = {};

// === Personaje Ch22 ===
let playerModel = null;
let mixer = null;
let animations = {};
let currentAnimation = null;
let isJoggingMode = false; // Para controlar si está en modo jogging
let isGatheringMode = false; // Para controlar si está en modo gathering
const fbxLoader = new FBXLoader().setPath('./models/T-pose/');

// === Sistema de Basura ===
let trashModels = [];
let trashInstances = [];
let trashLoader = new GLTFLoader().setPath('./models/elements/');
let collectedTrash = 0;
let currentLevel = 1;
let maxLevels = 3;
let trashPerLevel = 8; // Cantidad de basura por nivel
let isNearTrash = false;
let nearbyTrash = null;
let trashCollectionDistance = 0.8; // Distancia para recoger basura (aumentada para mejor detección)
let totalScore = 0; // Puntuación total
let hasCollectedFirstTrash = false; // Para mostrar el botón después de la primera bolsa
let trashCollectedInCurrentLevel = 0; // Contador de basura recogida en el nivel actual

// === Sistema de Audio ===
let trashAudio = null;

// Función para cargar el audio de basura
function loadTrashAudio() {
  trashAudio = new Audio('./extra/Audio_basura.aac');
  trashAudio.volume = 0.7; // Volumen moderado
  trashAudio.preload = 'auto';
  
  trashAudio.addEventListener('canplaythrough', () => {
    console.log('🎵 Trash audio loaded successfully');
  });
  
  trashAudio.addEventListener('error', (e) => {
    console.error('❌ Error loading trash audio:', e);
  });
}

// Función para reproducir el audio de basura
function playTrashAudio() {
  if (trashAudio) {
    trashAudio.currentTime = 0; // Reiniciar el audio
    trashAudio.play().catch(error => {
      console.log('Audio play failed (user interaction required):', error);
    });
    console.log('🎵 Playing trash collection audio');
  }
}

// === Sistema de Animaciones como Objetos ===
let animationObjects = [];
let animationLoader = new FBXLoader().setPath('./models/T-pose/animations/');
let isNearAnimation = false;
let nearbyAnimation = null;
let animationInteractionDistance = 0.8; // Distancia para interactuar con animaciones

// === Control de cámara en tercera persona ===
let cameraAngleX = 0; // Rotación vertical
let cameraAngleY = 0; // Rotación horizontal
const cameraDistance = 0.4; // Distancia de la cámara al personaje
const cameraHeight = 0.15; // Altura de la cámara
// Cargar el modelo del personaje
fbxLoader.load('Ch22_nonPBR.fbx', (fbx) => {
  playerModel = fbx;
  
  // Hacer el personaje EXTREMADAMENTE pequeño
  const scale = 0.001; // Mucho más pequeño que antes
  playerModel.scale.setScalar(scale);
  
  // Posicionar el personaje en el suelo
  playerModel.position.set(0, 0.15, 0); // Altura del centro del collider (0.3/2 = 0.15)
  
  // Configurar sombras
  playerModel.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  
  scene.add(playerModel);
  
  // Verificar el modelo y sus componentes
  console.log('Player model loaded:', playerModel);
  console.log('Model children:', playerModel.children);
  
  // Buscar el esqueleto en el modelo
  let skeleton = null;
  playerModel.traverse((child) => {
    if (child.isSkinnedMesh) {
      console.log('Found skinned mesh:', child);
      if (child.skeleton) {
        skeleton = child.skeleton;
        console.log('Found skeleton:', skeleton);
        console.log('Skeleton bones:', skeleton.bones.length);
      }
    }
  });
  
  if (!skeleton) {
    console.warn('No skeleton found in player model - animations may not work correctly');
  }
  
  // Configurar mixer para animaciones
  mixer = new THREE.AnimationMixer(playerModel);
  
  // Cargar todas las animaciones después de un pequeño delay
  setTimeout(() => {
    loadAnimations();
  }, 100);
  
  // Cargar modelos de basura después de un pequeño delay
  setTimeout(() => {
    loadTrashModels();
  }, 200);
  
  // Cargar audio de basura
  loadTrashAudio();
});

// Función para cargar todas las animaciones
function loadAnimations() {
  const animationLoader = new FBXLoader().setPath('./models/T-pose/animations/');
  
  // Cargar Walking
  animationLoader.load('Walking.fbx', (walkingAnim) => {
    if (walkingAnim.animations && walkingAnim.animations.length > 0) {
      animations.walking = mixer.clipAction(walkingAnim.animations[0]);
      animations.walking.setLoop(THREE.LoopRepeat);
      animations.walking.setEffectiveWeight(1.0);
      // Configurar para que solo anime huesos, no posición
      configureAnimationForBonesOnly(animations.walking);
      console.log('Walking animation loaded successfully');
      console.log('Walking animation clip:', walkingAnim.animations[0]);
    } else {
      console.error('Walking animation not found or invalid');
    }
  });
  
  // Cargar Jogging
  animationLoader.load('Jogging.fbx', (joggingAnim) => {
    if (joggingAnim.animations && joggingAnim.animations.length > 0) {
      animations.jogging = mixer.clipAction(joggingAnim.animations[0]);
      animations.jogging.setLoop(THREE.LoopRepeat);
      animations.jogging.setEffectiveWeight(1.0);
      configureAnimationForBonesOnly(animations.jogging);
      console.log('Jogging animation loaded');
    }
  });
  
  // Cargar Gathering Objects
  animationLoader.load('Gathering Objects.fbx', (gatheringAnim) => {
    if (gatheringAnim.animations && gatheringAnim.animations.length > 0) {
      animations.gathering = mixer.clipAction(gatheringAnim.animations[0]);
      animations.gathering.setLoop(THREE.LoopRepeat);
      animations.gathering.setEffectiveWeight(1.0);
      configureAnimationForBonesOnly(animations.gathering);
      console.log('Gathering animation loaded');
    }
  });
  
  // Cargar Jump
  animationLoader.load('Jump.fbx', (jumpAnim) => {
    if (jumpAnim.animations && jumpAnim.animations.length > 0) {
      animations.jump = mixer.clipAction(jumpAnim.animations[0]);
      animations.jump.setLoop(THREE.LoopOnce);
      animations.jump.setEffectiveWeight(1.0);
      configureAnimationForBonesOnly(animations.jump);
      
      // Configurar evento para cuando termine la animación de salto
      animations.jump.addEventListener('finished', () => {
        console.log('Jump animation finished');
        // Volver a la animación de movimiento si está moviéndose
        const isMoving = keyStates['KeyW'] || keyStates['KeyS'] || keyStates['KeyA'] || keyStates['KeyD'];
        if (isMoving && !isGatheringMode) {
          let animationToPlay = 'walking';
          if (isJoggingMode) {
            animationToPlay = 'jogging';
          }
          playAnimation(animationToPlay);
        } else {
          stopAnimation();
        }
      });
      
      console.log('Jump animation loaded');
    }
  });
  
  // Cargar Hip Hop Dancing
  animationLoader.load('Hip Hop Dancing.fbx', (hipHopAnim) => {
    if (hipHopAnim.animations && hipHopAnim.animations.length > 0) {
      animations.hipHop = mixer.clipAction(hipHopAnim.animations[0]);
      animations.hipHop.setLoop(THREE.LoopRepeat);
      animations.hipHop.setEffectiveWeight(1.0);
      configureAnimationForBonesOnly(animations.hipHop);
      console.log('Hip Hop Dancing animation loaded');
    }
  });
  
  // Cargar Detenido (animación por defecto)
  animationLoader.load('detenido.fbx', (detenidoAnim) => {
    if (detenidoAnim.animations && detenidoAnim.animations.length > 0) {
      animations.detenido = mixer.clipAction(detenidoAnim.animations[0]);
      animations.detenido.setLoop(THREE.LoopRepeat);
      animations.detenido.setEffectiveWeight(1.0);
      configureAnimationForBonesOnly(animations.detenido);
      console.log('Detenido animation loaded');
      
      // Establecer como animación por defecto
      playAnimation('detenido');
    }
  });
  
  // Verificar que todas las animaciones se cargaron después de un pequeño delay
  setTimeout(() => {
    console.log('All animations loaded:', animations);
    console.log('Available animations:', Object.keys(animations));
    console.log('Ready to use animations with controls!');
    
    // Comentado para no interferir con el control manual
    // testAnimations();
  }, 2000);
}

// === Funciones del Sistema de Basura ===

// Función para cargar todos los modelos de basura
function loadTrashModels() {
  const trashFiles = ['1trash_bag.glb', '3trash_bag.glb', 'trash_bag.glb', 'trash_bags_scan.glb'];
  
  let loadedCount = 0;
  
  trashFiles.forEach((filename, index) => {
    trashLoader.load(filename, (gltf) => {
      // Hacer el modelo más visible (un poco más grande que el personaje)
      const scale = 0.002; // Más grande para mejor visibilidad
      gltf.scene.scale.setScalar(scale);
      
      // Configurar sombras
      gltf.scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      
      trashModels.push({
        model: gltf.scene,
        filename: filename
      });
      
      loadedCount++;
      console.log(`Trash model loaded: ${filename} (${loadedCount}/${trashFiles.length})`);
      
      // Generar basura tan pronto como tengamos al menos un modelo
      if (loadedCount === 1) {
        console.log('First trash model loaded, generating initial trash instances...');
        generateTrashForLevel();
      }
      
      // Cuando todos los modelos estén cargados, regenerar con más variedad
      if (loadedCount === trashFiles.length) {
        console.log('All trash models loaded, regenerating trash with full variety...');
        setTimeout(() => {
          generateTrashForLevel();
        }, 500);
      }
    }, undefined, (error) => {
      console.error(`Error loading trash model ${filename}:`, error);
    });
  });
}

// Función para generar posiciones de basura DENTRO del escenario visible
function generateTrashPositions() {
  const positions = [];
  
  // Áreas DENTRO del escenario visible (basado en la imagen actual)
  const scenarioAreas = [
    // === CALLE PRINCIPAL (asfalto oscuro) - ZONA CENTRAL ===
    // Área central donde está el personaje
    { x: 0, z: 0, radius: 1.5, type: 'street_center' },
    { x: 0, z: -2, radius: 1.5, type: 'street_center' },
    { x: 0, z: 2, radius: 1.5, type: 'street_center' },
    
    // Lados de la calle principal (asfalto)
    { x: -2, z: 0, radius: 1, type: 'street_side' },
    { x: 2, z: 0, radius: 1, type: 'street_side' },
    { x: -2, z: -2, radius: 1, type: 'street_side' },
    { x: 2, z: -2, radius: 1, type: 'street_side' },
    { x: -2, z: 2, radius: 1, type: 'street_side' },
    { x: 2, z: 2, radius: 1, type: 'street_side' },
    
    // === ACERA/RAMPA DERECHA (gris claro) ===
    // Acera elevada que se ve en la imagen
    { x: 4, z: 0, radius: 1, type: 'sidewalk' },
    { x: 4, z: -2, radius: 1, type: 'sidewalk' },
    { x: 4, z: 2, radius: 1, type: 'sidewalk' },
    { x: 5, z: 0, radius: 0.8, type: 'sidewalk' },
    { x: 5, z: -1, radius: 0.8, type: 'sidewalk' },
    { x: 5, z: 1, radius: 0.8, type: 'sidewalk' },
    
    // === ÁREAS CERCANAS AL EDIFICIO (izquierda) ===
    // Cerca del edificio gris que se ve
    { x: -4, z: 0, radius: 1, type: 'building_area' },
    { x: -4, z: -2, radius: 1, type: 'building_area' },
    { x: -4, z: 2, radius: 1, type: 'building_area' },
    { x: -5, z: 0, radius: 0.8, type: 'building_area' },
    
    // === EXTENSIONES CERCANAS (no muy lejos) ===
    // Solo extensiones cercanas dentro del escenario visible
    { x: 0, z: -4, radius: 1.5, type: 'street_extended' },
    { x: 0, z: 4, radius: 1.5, type: 'street_extended' },
    { x: -1, z: -4, radius: 1, type: 'street_extended' },
    { x: 1, z: -4, radius: 1, type: 'street_extended' },
    { x: -1, z: 4, radius: 1, type: 'street_extended' },
    { x: 1, z: 4, radius: 1, type: 'street_extended' }
  ];
  
  for (let i = 0; i < trashPerLevel; i++) {
    const area = scenarioAreas[Math.floor(Math.random() * scenarioAreas.length)];
    
    // Generar posición aleatoria dentro del área
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * area.radius;
    
    const x = area.x + Math.cos(angle) * distance;
    const z = area.z + Math.sin(angle) * distance;
    const y = 0.15; // Altura del piso (mismo nivel que el personaje)
    
    // Verificar que esté dentro de límites razonables del escenario
    if (Math.abs(x) <= 6 && Math.abs(z) <= 5) {
      positions.push(new THREE.Vector3(x, y, z));
    } else {
      // Si está fuera, usar una posición más cercana al centro
      const centerX = area.x * 0.7;
      const centerZ = area.z * 0.7;
      positions.push(new THREE.Vector3(centerX, 0.15, centerZ));
    }
  }
  
  console.log(`Generated ${positions.length} trash positions INSIDE the visible scenario`);
  return positions;
}

// Función para generar basura para el nivel actual
function generateTrashForLevel() {
  console.log(`Generating trash for level ${currentLevel}...`);
  console.log(`Available trash models: ${trashModels.length}`);
  
  // Limpiar basura anterior
  trashInstances.forEach(trash => {
    scene.remove(trash);
  });
  trashInstances = [];
  
  if (trashModels.length === 0) {
    console.warn('No trash models available yet, skipping generation');
    return;
  }
  
  const positions = generateTrashPositions();
  console.log(`Generated ${positions.length} positions for trash`);
  
  positions.forEach((position, index) => {
    // Seleccionar modelo aleatorio
    const randomModel = trashModels[Math.floor(Math.random() * trashModels.length)];
    const trashInstance = randomModel.model.clone();
    
    // Posicionar en el piso
    trashInstance.position.copy(position);
    
    // Rotación aleatoria
    trashInstance.rotation.y = Math.random() * Math.PI * 2;
    
    // Hacer el objeto más visible agregando un pequeño brillo
    trashInstance.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.emissive = new THREE.Color(0x111111); // Pequeño brillo
      }
    });
    
    // Agregar identificador único para debug
    trashInstance.userData = {
      isTrash: true,
      id: `trash_${index + 1}`,
      level: currentLevel,
      model: randomModel.filename
    };
    
    // Agregar a la escena
    scene.add(trashInstance);
    trashInstances.push(trashInstance);
    
    console.log(`Trash instance ${index + 1} created at: (${position.x.toFixed(2)}, ${position.y.toFixed(2)}, ${position.z.toFixed(2)}) using model: ${randomModel.filename}`);
  });
  
  console.log(`✅ Successfully generated ${trashInstances.length} trash instances for level ${currentLevel}`);
  console.log(`Trash instances in scene:`, trashInstances.length);
  
  // Debug: Verificar que los objetos estén realmente en la escena
  setTimeout(() => {
    console.log('🔍 Debug: Checking trash instances in scene...');
    let foundInScene = 0;
    scene.traverse((child) => {
      if (child.userData && child.userData.isTrash) {
        foundInScene++;
      }
    });
    console.log(`Found ${foundInScene} trash objects in scene`);
  }, 1000);
}

// Función para detectar basura cercana
function checkNearbyTrash() {
  if (!playerModel || trashInstances.length === 0) {
    isNearTrash = false;
    nearbyTrash = null;
    return;
  }
  
  const playerPosition = new THREE.Vector3().copy(playerCollider.end);
  playerPosition.y -= 0.15;
  
  let closestTrash = null;
  let closestDistance = Infinity;
  
  trashInstances.forEach(trash => {
    const distance = playerPosition.distanceTo(trash.position);
    if (distance < trashCollectionDistance && distance < closestDistance) {
      closestDistance = distance;
      closestTrash = trash;
      console.log(`🎯 Trash nearby! Distance: ${distance.toFixed(2)}, ID: ${trash.userData.id}`);
    }
  });
  
  isNearTrash = closestTrash !== null;
  nearbyTrash = closestTrash;
  
  // Actualizar instrucciones con cambio de color más dramático
  const instructionElement = document.getElementById('instructionText');
  if (isNearTrash) {
    instructionElement.textContent = '¡Presiona 3 para recoger la basura!';
    instructionElement.style.color = '#00ffff'; // Azul fosforescente
    instructionElement.style.fontSize = '16px';
    instructionElement.style.fontWeight = 'bold';
    instructionElement.style.textShadow = '0 0 10px #00ffff, 0 0 20px #00ffff, 0 0 30px #00ffff';
    instructionElement.style.animation = 'pulse 1s infinite';
  } else {
    instructionElement.textContent = 'Presiona 3 cerca de la basura para recogerla';
    instructionElement.style.color = '#ffffff'; // Blanco
    instructionElement.style.fontSize = '12px';
    instructionElement.style.fontWeight = 'bold';
    instructionElement.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
    instructionElement.style.animation = 'none';
  }
}

// Función para recoger basura
function collectTrash() {
  if (!isNearTrash || !nearbyTrash) {
    console.log('❌ No trash nearby to collect');
    return;
  }
  
  console.log(`🎯 Collecting trash: ${nearbyTrash.userData.id} at position (${nearbyTrash.position.x.toFixed(2)}, ${nearbyTrash.position.y.toFixed(2)}, ${nearbyTrash.position.z.toFixed(2)})`);
  
  // Reproducir audio de recolección
  playTrashAudio();
  
  // Remover de la escena
  scene.remove(nearbyTrash);
  
  // Remover de la lista
  const index = trashInstances.indexOf(nearbyTrash);
  if (index > -1) {
    trashInstances.splice(index, 1);
  }
  
  // Incrementar contador y puntuación
  collectedTrash++;
  totalScore += 10; // 10 puntos por bolsa
  trashCollectedInCurrentLevel++; // Incrementar contador del nivel actual
  
  // Marcar que se ha recogido la primera bolsa del juego
  if (!hasCollectedFirstTrash) {
    hasCollectedFirstTrash = true;
  }
  
  // Mostrar botón después de recoger la primera bolsa de cualquier nivel
  if (trashCollectedInCurrentLevel === 1) {
    showAdvanceButton();
  }
  
  // Actualizar interfaz con efecto visual
  const counterElement = document.getElementById('trashCounter');
  counterElement.textContent = `Basura recolectada: ${collectedTrash}`;
  
  const scoreElement = document.getElementById('scoreDisplay');
  scoreElement.textContent = `Puntuación: ${totalScore}`;
  
  // Efecto visual en el contador y puntuación
  counterElement.style.color = '#00ffff'; // Azul fosforescente
  counterElement.style.fontSize = '16px';
  counterElement.style.fontWeight = 'bold';
  counterElement.style.textShadow = '0 0 10px #00ffff, 0 0 20px #00ffff';
  
  scoreElement.style.color = '#00ffff'; // Azul fosforescente
  scoreElement.style.fontSize = '20px';
  scoreElement.style.fontWeight = 'bold';
  scoreElement.style.textShadow = '0 0 10px #00ffff, 0 0 20px #00ffff';
  
  // Restaurar estilo después de 1 segundo
  setTimeout(() => {
    counterElement.style.color = '#ffffff'; // Blanco puro
    counterElement.style.fontSize = '14px';
    counterElement.style.fontWeight = 'normal';
    counterElement.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
    
    scoreElement.style.color = '#ffffff'; // Blanco
    scoreElement.style.fontSize = '18px';
    scoreElement.style.fontWeight = 'bold';
    scoreElement.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
  }, 1000);
  
  console.log(`✅ Trash collected! Total: ${collectedTrash}, Score: ${totalScore}`);
  
  // Verificar si se completó el nivel
  if (trashInstances.length === 0) {
    completeLevel();
  }
  
  // Resetear detección
  isNearTrash = false;
  nearbyTrash = null;
  
  // Actualizar instrucciones inmediatamente
  const instructionElement = document.getElementById('instructionText');
  instructionElement.textContent = 'Presiona 3 cerca de la basura para recogerla';
  instructionElement.style.color = 'white';
  instructionElement.style.fontSize = '14px';
  instructionElement.style.fontWeight = 'normal';
  instructionElement.style.animation = 'none';
}

// Función para mostrar el botón de avanzar nivel
function showAdvanceButton() {
  const button = document.getElementById('advanceLevelButton');
  
  // Cambiar texto según el nivel
  if (currentLevel < maxLevels) {
    button.textContent = 'Si quieres puedes avanzar de nivel';
    button.style.background = 'linear-gradient(135deg, #4a90e2 0%, #87ceeb 100%)'; // Azul brillante a azul cielo
  } else if (currentLevel === maxLevels) {
    button.textContent = 'Finalizar jugada';
    button.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)'; // Azul marino
  }
  
  button.style.display = 'block';
  
  // Efecto de aparición
  button.style.opacity = '0';
  button.style.transform = 'translateX(-50%) translateY(20px)';
  
  setTimeout(() => {
    button.style.transition = 'all 0.5s ease';
    button.style.opacity = '1';
    button.style.transform = 'translateX(-50%) translateY(0px)';
  }, 100);
  
  console.log(`🎉 Advance level button appeared for level ${currentLevel}!`);
}

// Función para ocultar el botón de avanzar nivel
function hideAdvanceButton() {
  const button = document.getElementById('advanceLevelButton');
  button.style.display = 'none';
  console.log('🔒 Advance level button hidden');
}

// Función para avanzar al siguiente nivel manualmente
function advanceToNextLevel() {
  if (currentLevel >= maxLevels) {
    console.log('🎉 All levels completed!');
    return;
  }
  
  console.log(`🚀 Manually advancing from level ${currentLevel} to level ${currentLevel + 1}`);
  
  // Ocultar botón
  hideAdvanceButton();
  
  // Resetear contador del nivel actual
  trashCollectedInCurrentLevel = 0;
  
  // Avanzar nivel
  currentLevel++;
  document.getElementById('levelDisplay').textContent = `Nivel: ${currentLevel}/3`;
  
  // Generar basura para el nuevo nivel
  setTimeout(() => {
    generateTrashForLevel();
    console.log(`✅ Level ${currentLevel} started with new trash!`);
  }, 1000);
}

// Función para finalizar el juego (nivel 3)
function finalizeGame() {
  console.log('🎉 Finalizing game!');
  
  // Ocultar botón principal
  hideAdvanceButton();
  
  // Ejecutar animación Hip Hop Dancing
  playAnimation('hipHop');
  
  // Crear mensaje de finalización con paleta de colores de ciudad
  const finalMessage = document.createElement('div');
  finalMessage.id = 'finalMessage';
  finalMessage.style.position = 'fixed';
  finalMessage.style.top = '50%';
  finalMessage.style.left = '50%';
  finalMessage.style.transform = 'translate(-50%, -50%)';
  finalMessage.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)'; // Azul marino
  finalMessage.style.color = 'white';
  finalMessage.style.padding = '40px';
  finalMessage.style.borderRadius = '20px';
  finalMessage.style.textAlign = 'center';
  finalMessage.style.fontFamily = 'Arial, sans-serif';
  finalMessage.style.zIndex = '3000';
  finalMessage.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.7)';
  finalMessage.style.border = '3px solid #4a90e2'; // Azul brillante
  finalMessage.style.backdropFilter = 'blur(10px)';
  
  finalMessage.innerHTML = `
    <h2 style="margin: 0 0 20px 0; color: #87ceeb; font-size: 28px; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);">¡Gracias por jugar!</h2>
    <p style="margin: 0 0 30px 0; font-size: 18px; color: #ffffff;">Esta fue tu puntuación:</p>
    <div style="font-size: 36px; font-weight: bold; color: #4a90e2; margin: 20px 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);">${totalScore} puntos</div>
    <p style="margin: 0 0 20px 0; font-size: 16px; color: #b0e0e6;">Basura recolectada: ${collectedTrash} bolsas</p>
  `;
  
  // Crear botón de reiniciar con colores de ciudad
  const restartButton = document.createElement('button');
  restartButton.textContent = 'Reiniciar';
  restartButton.style.padding = '15px 30px';
  restartButton.style.fontSize = '18px';
  restartButton.style.fontWeight = 'bold';
  restartButton.style.color = 'white';
  restartButton.style.background = 'linear-gradient(135deg, #4a90e2 0%, #87ceeb 100%)'; // Azul brillante a azul cielo
  restartButton.style.border = 'none';
  restartButton.style.borderRadius = '25px';
  restartButton.style.cursor = 'pointer';
  restartButton.style.marginTop = '20px';
  restartButton.style.transition = 'all 0.3s ease';
  restartButton.style.boxShadow = '0 6px 20px rgba(39, 174, 96, 0.4)';
  restartButton.style.textShadow = '1px 1px 2px rgba(0,0,0,0.3)';
  
  // Efecto hover para el botón de reiniciar
  restartButton.addEventListener('mouseenter', () => {
    restartButton.style.background = 'linear-gradient(135deg, #2a5298 0%, #4a90e2 100%)';
    restartButton.style.transform = 'scale(1.05)';
    restartButton.style.boxShadow = '0 8px 25px rgba(39, 174, 96, 0.6)';
  });
  
  restartButton.addEventListener('mouseleave', () => {
    restartButton.style.background = 'linear-gradient(135deg, #4a90e2 0%, #87ceeb 100%)';
    restartButton.style.transform = 'scale(1)';
    restartButton.style.boxShadow = '0 6px 20px rgba(39, 174, 96, 0.4)';
  });
  
  // Evento click para reiniciar
  restartButton.addEventListener('click', () => {
    console.log('🔄 Restarting game...');
    location.reload(); // Refrescar la página
  });
  
  finalMessage.appendChild(restartButton);
  container.appendChild(finalMessage);
  
  // Efecto de aparición
  finalMessage.style.opacity = '0';
  finalMessage.style.transform = 'translate(-50%, -50%) scale(0.8)';
  
  setTimeout(() => {
    finalMessage.style.transition = 'all 0.5s ease';
    finalMessage.style.opacity = '1';
    finalMessage.style.transform = 'translate(-50%, -50%) scale(1)';
  }, 100);
  
  // Ocultar mensaje después de 3 segundos y crear botón flotante
  setTimeout(() => {
    finalMessage.style.transition = 'all 0.5s ease';
    finalMessage.style.opacity = '0';
    finalMessage.style.transform = 'translate(-50%, -50%) scale(0.8)';
    
    setTimeout(() => {
      container.removeChild(finalMessage);
      createEndGameButton();
    }, 500);
  }, 3000);
  
  // Actualizar instrucciones
  const instructionElement = document.getElementById('instructionText');
  instructionElement.textContent = '¡JUEGO FINALIZADO! ¡Bailando Hip Hop!';
  instructionElement.style.color = '#00ffff'; // Azul fosforescente
  instructionElement.style.fontSize = '18px';
  instructionElement.style.fontWeight = 'bold';
  instructionElement.style.textShadow = '0 0 10px #00ffff, 0 0 20px #00ffff, 0 0 30px #00ffff';
  
  console.log('🎉 Game finalized with final message and restart button!');
}

// Función para crear el botón "Fin del juego"
function createEndGameButton() {
  const endGameButton = document.createElement('button');
  endGameButton.id = 'endGameButton';
  endGameButton.textContent = 'Fin del juego';
  endGameButton.style.position = 'fixed';
  endGameButton.style.bottom = '20px';
  endGameButton.style.left = '50%';
  endGameButton.style.transform = 'translateX(-50%)';
  endGameButton.style.padding = '15px 30px';
  endGameButton.style.fontSize = '16px';
  endGameButton.style.fontWeight = 'bold';
  endGameButton.style.color = 'white';
  endGameButton.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)'; // Azul marino
  endGameButton.style.border = 'none';
  endGameButton.style.borderRadius = '25px';
  endGameButton.style.cursor = 'pointer';
  endGameButton.style.boxShadow = '0 6px 20px rgba(30, 60, 114, 0.4)';
  endGameButton.style.zIndex = '2000';
  endGameButton.style.fontFamily = 'Arial, sans-serif';
  endGameButton.style.transition = 'all 0.3s ease';
  endGameButton.style.animation = 'float 2s ease-in-out infinite';
  endGameButton.style.textShadow = '1px 1px 2px rgba(0,0,0,0.3)';
  
  // Efecto hover
  endGameButton.addEventListener('mouseenter', () => {
    endGameButton.style.background = 'linear-gradient(135deg, #2a5298 0%, #1e3c72 100%)';
    endGameButton.style.transform = 'translateX(-50%) scale(1.05)';
    endGameButton.style.boxShadow = '0 8px 25px rgba(30, 60, 114, 0.6)';
  });
  
  endGameButton.addEventListener('mouseleave', () => {
    endGameButton.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)';
    endGameButton.style.transform = 'translateX(-50%) scale(1)';
    endGameButton.style.boxShadow = '0 6px 20px rgba(30, 60, 114, 0.4)';
  });
  
  // Evento click para mostrar el mensaje
  endGameButton.addEventListener('click', () => {
    showFinalMessage();
  });
  
  container.appendChild(endGameButton);
  console.log('🎮 End game button created!');
}

// Función para mostrar el mensaje final (con botón "Atrás")
function showFinalMessage() {
  // Crear mensaje de finalización con paleta de colores de ciudad
  const finalMessage = document.createElement('div');
  finalMessage.id = 'finalMessage';
  finalMessage.style.position = 'fixed';
  finalMessage.style.top = '50%';
  finalMessage.style.left = '50%';
  finalMessage.style.transform = 'translate(-50%, -50%)';
  finalMessage.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)'; // Azul marino
  finalMessage.style.color = 'white';
  finalMessage.style.padding = '40px';
  finalMessage.style.borderRadius = '20px';
  finalMessage.style.textAlign = 'center';
  finalMessage.style.fontFamily = 'Arial, sans-serif';
  finalMessage.style.zIndex = '3000';
  finalMessage.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.7)';
  finalMessage.style.border = '3px solid #4a90e2'; // Azul brillante
  finalMessage.style.backdropFilter = 'blur(10px)';
  
  finalMessage.innerHTML = `
    <h2 style="margin: 0 0 20px 0; color: #87ceeb; font-size: 28px; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);">¡Gracias por jugar!</h2>
    <p style="margin: 0 0 30px 0; font-size: 18px; color: #ffffff;">Esta fue tu puntuación:</p>
    <div style="font-size: 36px; font-weight: bold; color: #4a90e2; margin: 20px 0; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);">${totalScore} puntos</div>
    <p style="margin: 0 0 20px 0; font-size: 16px; color: #b0e0e6;">Basura recolectada: ${collectedTrash} bolsas</p>
  `;
  
  // Crear botón de reiniciar
  const restartButton = document.createElement('button');
  restartButton.textContent = 'Reiniciar';
  restartButton.style.padding = '15px 30px';
  restartButton.style.fontSize = '18px';
  restartButton.style.fontWeight = 'bold';
  restartButton.style.color = 'white';
  restartButton.style.background = 'linear-gradient(135deg, #4a90e2 0%, #87ceeb 100%)'; // Azul brillante a azul cielo
  restartButton.style.border = 'none';
  restartButton.style.borderRadius = '25px';
  restartButton.style.cursor = 'pointer';
  restartButton.style.marginTop = '20px';
  restartButton.style.marginRight = '10px';
  restartButton.style.transition = 'all 0.3s ease';
  restartButton.style.boxShadow = '0 6px 20px rgba(39, 174, 96, 0.4)';
  restartButton.style.textShadow = '1px 1px 2px rgba(0,0,0,0.3)';
  
  // Crear botón "Atrás"
  const backButton = document.createElement('button');
  backButton.textContent = 'Atrás';
  backButton.style.padding = '15px 30px';
  backButton.style.fontSize = '18px';
  backButton.style.fontWeight = 'bold';
  backButton.style.color = 'white';
  backButton.style.background = 'linear-gradient(135deg, #2a5298 0%, #1e3c72 100%)'; // Azul marino oscuro
  backButton.style.border = 'none';
  backButton.style.borderRadius = '25px';
  backButton.style.cursor = 'pointer';
  backButton.style.marginTop = '20px';
  backButton.style.marginLeft = '10px';
  backButton.style.transition = 'all 0.3s ease';
  backButton.style.boxShadow = '0 6px 20px rgba(149, 165, 166, 0.4)';
  backButton.style.textShadow = '1px 1px 2px rgba(0,0,0,0.3)';
  
  // Efectos hover para botones
  restartButton.addEventListener('mouseenter', () => {
    restartButton.style.background = 'linear-gradient(135deg, #2a5298 0%, #4a90e2 100%)';
    restartButton.style.transform = 'scale(1.05)';
    restartButton.style.boxShadow = '0 8px 25px rgba(39, 174, 96, 0.6)';
  });
  
  restartButton.addEventListener('mouseleave', () => {
    restartButton.style.background = 'linear-gradient(135deg, #4a90e2 0%, #87ceeb 100%)';
    restartButton.style.transform = 'scale(1)';
    restartButton.style.boxShadow = '0 6px 20px rgba(39, 174, 96, 0.4)';
  });
  
  backButton.addEventListener('mouseenter', () => {
    backButton.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)';
    backButton.style.transform = 'scale(1.05)';
    backButton.style.boxShadow = '0 8px 25px rgba(149, 165, 166, 0.6)';
  });
  
  backButton.addEventListener('mouseleave', () => {
    backButton.style.background = 'linear-gradient(135deg, #2a5298 0%, #1e3c72 100%)';
    backButton.style.transform = 'scale(1)';
    backButton.style.boxShadow = '0 6px 20px rgba(149, 165, 166, 0.4)';
  });
  
  // Eventos click
  restartButton.addEventListener('click', () => {
    console.log('🔄 Restarting game...');
    location.reload();
  });
  
  backButton.addEventListener('click', () => {
    container.removeChild(finalMessage);
  });
  
  finalMessage.appendChild(restartButton);
  finalMessage.appendChild(backButton);
  container.appendChild(finalMessage);
  
  // Efecto de aparición
  finalMessage.style.opacity = '0';
  finalMessage.style.transform = 'translate(-50%, -50%) scale(0.8)';
  
  setTimeout(() => {
    finalMessage.style.transition = 'all 0.5s ease';
    finalMessage.style.opacity = '1';
    finalMessage.style.transform = 'translate(-50%, -50%) scale(1)';
  }, 100);
}

// Función para completar nivel
function completeLevel() {
  console.log(`Level ${currentLevel} completed!`);
  
  // Ocultar botón de avanzar nivel cuando se completa automáticamente
  hideAdvanceButton();
  
  // Resetear contador del nivel actual
  trashCollectedInCurrentLevel = 0;
  
  if (currentLevel < maxLevels) {
    // Pasar al siguiente nivel
    currentLevel++;
    document.getElementById('levelDisplay').textContent = `Nivel: ${currentLevel}/3`;
    
    // Generar basura para el nuevo nivel
    setTimeout(() => {
      generateTrashForLevel();
    }, 1000);
    
    console.log(`Starting level ${currentLevel}`);
  } else {
    // Completar todos los niveles - usar la función de finalización
    console.log('All levels completed! Finalizing game...');
    finalizeGame();
  }
}

// Función de test para forzar la aparición de basura
function forceTrashAppearance() {
  console.log('🧪 FORCING TRASH APPEARANCE - TEST MODE');
  
  if (trashModels.length === 0) {
    console.error('❌ No trash models loaded yet!');
    return;
  }
  
  // Crear basura de prueba EN EL PISO del escenario
  const testPositions = [
    new THREE.Vector3(0, 0.15, 0),       // Frente al personaje (calle central)
    new THREE.Vector3(2, 0.15, 0),       // A la derecha (calle)
    new THREE.Vector3(-2, 0.15, 0),      // A la izquierda (calle)
    new THREE.Vector3(0, 0.15, 2),       // Adelante (calle)
    new THREE.Vector3(0, 0.15, -2),      // Atrás (calle)
    new THREE.Vector3(4, 0.15, 0),       // En la acera derecha
    new THREE.Vector3(-4, 0.15, 0),      // Cerca del edificio
    new THREE.Vector3(1, 0.15, 1),       // Diagonal en la calle
  ];
  
  testPositions.forEach((position, index) => {
    const randomModel = trashModels[Math.floor(Math.random() * trashModels.length)];
    const trashInstance = randomModel.model.clone();
    
    trashInstance.position.copy(position);
    trashInstance.rotation.y = Math.random() * Math.PI * 2;
    
    // Hacer muy visible
    trashInstance.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.emissive = new THREE.Color(0x333333); // Brillo más fuerte
      }
    });
    
    trashInstance.userData = {
      isTrash: true,
      id: `test_trash_${index + 1}`,
      level: 'test',
      model: randomModel.filename
    };
    
    scene.add(trashInstance);
    trashInstances.push(trashInstance);
    
    console.log(`🧪 Test trash ${index + 1} created at: (${position.x}, ${position.y}, ${position.z}) using: ${randomModel.filename}`);
  });
  
  console.log(`🧪 Created ${testPositions.length} test trash instances`);
}

// Función para verificar que la basura esté dentro del escenario
function checkTrashInScenario() {
  console.log('🔍 Checking trash positions within scenario...');
  
  if (trashInstances.length === 0) {
    console.log('❌ No trash instances found');
    return;
  }
  
  let insideScenario = 0;
  let outsideScenario = 0;
  
  trashInstances.forEach((trash, index) => {
    const pos = trash.position;
    const isInside = Math.abs(pos.x) <= 6 && Math.abs(pos.z) <= 5;
    const isOnGround = Math.abs(pos.y - 0.15) <= 0.1; // Debe estar en el piso
    
    if (isInside && isOnGround) {
      insideScenario++;
      console.log(`✅ Trash ${index + 1}: ON GROUND in scenario at (${pos.x.toFixed(2)}, ${pos.y.toFixed(2)}, ${pos.z.toFixed(2)})`);
    } else if (isInside && !isOnGround) {
      outsideScenario++;
      console.log(`❌ Trash ${index + 1}: FLOATING in scenario at (${pos.x.toFixed(2)}, ${pos.y.toFixed(2)}, ${pos.z.toFixed(2)}) - SHOULD BE ON GROUND!`);
    } else {
      outsideScenario++;
      console.log(`❌ Trash ${index + 1}: OUTSIDE scenario at (${pos.x.toFixed(2)}, ${pos.y.toFixed(2)}, ${pos.z.toFixed(2)})`);
    }
  });
  
  console.log(`📊 Summary: ${insideScenario} inside scenario, ${outsideScenario} outside scenario`);
}

// Función para limpiar basura flotante y regenerar correctamente
function fixFloatingTrash() {
  console.log('🔧 FIXING FLOATING TRASH - Removing all floating elements...');
  
  // Remover TODA la basura actual
  trashInstances.forEach(trash => {
    scene.remove(trash);
  });
  trashInstances = [];
  
  // Limpiar cualquier basura flotante en la escena
  const objectsToRemove = [];
  scene.traverse((child) => {
    if (child.userData && child.userData.isTrash) {
      objectsToRemove.push(child);
    }
  });
  
  objectsToRemove.forEach(obj => {
    scene.remove(obj);
  });
  
  console.log(`🗑️ Removed ${objectsToRemove.length} floating trash objects`);
  
  // Regenerar basura EN EL PISO
  if (trashModels.length > 0) {
    console.log('✅ Regenerating trash ON THE GROUND...');
    generateTrashForLevel();
  } else {
    console.log('⚠️ No trash models loaded yet');
  }
}

// Agregar funciones globales para testing
window.forceTrashAppearance = forceTrashAppearance;
window.generateTrashForLevel = generateTrashForLevel;
window.checkTrashInScenario = checkTrashInScenario;
window.fixFloatingTrash = fixFloatingTrash;
window.showAdvanceButton = showAdvanceButton;
window.advanceToNextLevel = advanceToNextLevel;
window.finalizeGame = finalizeGame;

// Función para configurar animaciones para que solo afecten huesos
function configureAnimationForBonesOnly(animationAction) {
  if (!animationAction || !animationAction.getClip()) return;
  
  const clip = animationAction.getClip();
  
  // NO filtrar las pistas - dejar que todas las animaciones se reproduzcan
  // Solo asegurar que la posición del modelo se mantenga independiente
  console.log(`Animation configured: ${clip.name} (${clip.tracks.length} tracks)`);
}

// Función para probar las animaciones
function testAnimations() {
  console.log('Testing animations...');
  
  // Probar cada animación por 2 segundos
  const testSequence = [
    { name: 'walking', duration: 2000 },
    { name: 'jogging', duration: 2000 },
    { name: 'gathering', duration: 2000 },
    { name: 'jump', duration: 1000 }
  ];
  
  let currentTest = 0;
  
  function runNextTest() {
    if (currentTest < testSequence.length) {
      const test = testSequence[currentTest];
      console.log(`Testing animation: ${test.name}`);
      
      if (animations[test.name]) {
        playAnimation(test.name);
        setTimeout(() => {
          stopAnimation();
          currentTest++;
          setTimeout(runNextTest, 500);
        }, test.duration);
      } else {
        console.log(`Animation ${test.name} not available`);
        currentTest++;
        setTimeout(runNextTest, 500);
      }
    } else {
      console.log('Animation testing completed');
    }
  }
  
  // Iniciar las pruebas después de un pequeño delay
  setTimeout(runNextTest, 1000);
}

// Función para cambiar animación (COMPLETAMENTE INDEPENDIENTE DE POSICIÓN)
function playAnimation(animationName) {
  if (!mixer || !animations[animationName]) {
    console.log(`Animation ${animationName} not available`);
    return;
  }
  
  // Para la animación de salto, siempre ejecutarla (no verificar si ya está reproduciendo)
  if (animationName === 'jump') {
    // Detener animación actual
    if (currentAnimation) {
      currentAnimation.stop();
      currentAnimation.reset();
    }
    
    // Reproducir animación de salto
    currentAnimation = animations[animationName];
    currentAnimation.reset();
    currentAnimation.setEffectiveWeight(1.0);
    currentAnimation.setEffectiveTimeScale(1.0);
    currentAnimation.enabled = true;
    currentAnimation.play();
    
    console.log(`Playing animation: ${animationName}`);
    return;
  }
  
  // Para otras animaciones, solo cambiar si es una animación diferente
  if (currentAnimation === animations[animationName]) {
    return; // Ya está reproduciendo esta animación
  }
  
  // Detener animación actual
  if (currentAnimation) {
    currentAnimation.stop();
    currentAnimation.reset();
  }
  
  // Reproducir nueva animación
  currentAnimation = animations[animationName];
  currentAnimation.reset();
  currentAnimation.setEffectiveWeight(1.0);
  currentAnimation.setEffectiveTimeScale(1.0);
  currentAnimation.enabled = true;
  
  // Reproducir la animación
  currentAnimation.play();
  
  console.log(`Playing animation: ${animationName}`);
}

// Función para detener animación
function stopAnimation() {
  if (currentAnimation) {
    currentAnimation.stop();
    currentAnimation.reset();
    currentAnimation = null;
    console.log('Animation stopped');
  }
}

const vector1 = new THREE.Vector3();
const vector2 = new THREE.Vector3();
const vector3 = new THREE.Vector3();

// === Controles ===
document.addEventListener('keydown', (event) => {
  keyStates[event.code] = true;
  
  // Control de animaciones
  if (event.code === 'Digit2') {
    isJoggingMode = true;
  } else if (event.code === 'Digit3') {
    // Recoger basura si está cerca
    if (isNearTrash) {
      collectTrash();
    } else {
      // Si no hay basura cerca, activar modo gathering
      isGatheringMode = true;
      playAnimation('gathering');
    }
  } else if (event.code === 'Space') {
    // Recoger basura si está cerca, sino hacer salto
    if (isNearTrash) {
      collectTrash();
    } else {
      playAnimation('jump');
    }
  }
});

document.addEventListener('keyup', (event) => {
  keyStates[event.code] = false;
  
  // Control de animaciones
  if (event.code === 'Digit2') {
    isJoggingMode = false;
  } else if (event.code === 'Digit3') {
    // Solo detener gathering si no se recogió basura
    if (isGatheringMode) {
      isGatheringMode = false;
      stopAnimation();
    }
  }
});

container.addEventListener('mousedown', () => {
  document.body.requestPointerLock();
  mouseTime = performance.now();
});

document.addEventListener('mouseup', () => {
  // Sin funcionalidad de lanzar pelotas
});

document.body.addEventListener('mousemove', (event) => {
  if (document.pointerLockElement === document.body) {
    // Control de cámara 360 grados
    cameraAngleY -= event.movementX / 500; // Rotación horizontal
    cameraAngleX -= event.movementY / 500; // Rotación vertical
    cameraAngleX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, cameraAngleX)); // Limitar rotación vertical
  }
});

window.addEventListener('resize', onWindowResize);

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}




// === Movimiento del jugador ===
function playerCollisions() {
  const result = worldOctree.capsuleIntersect(playerCollider);
  playerOnFloor = false;
  if (result) {
    playerOnFloor = result.normal.y > 0;
    if (!playerOnFloor) {
      playerVelocity.addScaledVector(result.normal, -result.normal.dot(playerVelocity));
    }
    playerCollider.translate(result.normal.multiplyScalar(result.depth));
  }
}

function updatePlayer(deltaTime) {
  let damping = Math.exp(-4 * deltaTime) - 1;
  if (!playerOnFloor) {
    playerVelocity.y -= GRAVITY * deltaTime;
    damping *= 0.1;
  }
  playerVelocity.addScaledVector(playerVelocity, damping);
  const deltaPosition = playerVelocity.clone().multiplyScalar(deltaTime);
  playerCollider.translate(deltaPosition);
  playerCollisions();
  
  // === Sincronizar personaje con collider (INDEPENDIENTE DE ANIMACIONES) ===
  if (playerModel) {
    // FORZAR la posición del personaje basada en el collider
    const playerPosition = new THREE.Vector3().copy(playerCollider.end);
    playerPosition.y -= 0.15; // Ajustar para que esté en el centro del collider (0.3/2)
    
    // Establecer posición y rotación independientemente de las animaciones
    playerModel.position.set(playerPosition.x, playerPosition.y, playerPosition.z);
    
    // Rotación del personaje basada en la dirección del movimiento
    if (playerVelocity.length() > 0.1) {
      const moveDirection = new THREE.Vector3().copy(playerVelocity).normalize();
      const angle = Math.atan2(moveDirection.x, moveDirection.z);
      playerModel.rotation.set(0, angle, 0);
    }
  }
  
  // === Cámara en tercera persona con detección de colisiones ===
  updateThirdPersonCamera();
}

function updateThirdPersonCamera() {
  // CÁMARA COMPLETAMENTE INDEPENDIENTE DE ANIMACIONES
  // Usar SOLO la posición del collider (nunca del modelo animado)
  const playerPosition = new THREE.Vector3().copy(playerCollider.end);
  
  // Calcular posición ideal de la cámara con control 360 grados
  const idealCameraPosition = new THREE.Vector3();
  idealCameraPosition.x = playerPosition.x + Math.sin(cameraAngleY) * Math.cos(cameraAngleX) * cameraDistance;
  idealCameraPosition.y = playerPosition.y + cameraHeight + Math.sin(cameraAngleX) * cameraDistance;
  idealCameraPosition.z = playerPosition.z + Math.cos(cameraAngleY) * Math.cos(cameraAngleX) * cameraDistance;
  
  // Detectar colisiones con el mundo
  const cameraCollider = new THREE.Sphere(idealCameraPosition, 0.05);
  const collision = worldOctree.sphereIntersect(cameraCollider);
  
  let finalCameraPosition;
  if (collision) {
    // Si hay colisión, mover la cámara hacia el personaje
    const direction = new THREE.Vector3().subVectors(playerPosition, idealCameraPosition).normalize();
    finalCameraPosition = new THREE.Vector3().copy(idealCameraPosition).addScaledVector(direction, collision.depth + 0.05);
  } else {
    finalCameraPosition = idealCameraPosition;
  }
  
  // Suavizar el movimiento de la cámara
  camera.position.lerp(finalCameraPosition, 0.1);
  
  // Hacer que la cámara mire hacia el personaje (SOLO usando collider)
  const lookAtPosition = new THREE.Vector3().copy(playerPosition);
  lookAtPosition.y += 0.05;
  camera.lookAt(lookAtPosition);
}

function controls(deltaTime) {
  // Verificar si hay movimiento
  const isMoving = keyStates['KeyW'] || keyStates['KeyS'] || keyStates['KeyA'] || keyStates['KeyD'];
  
  if (isMoving) {
    // Determinar velocidad y animación según el modo
    let speedMultiplier = 1;
    let animationToPlay = 'walking';
    
    if (isJoggingMode) {
      speedMultiplier = 1.5;
      animationToPlay = 'jogging';
    }
    
    const speedDelta = deltaTime * (playerOnFloor ? 6 : 3) * speedMultiplier;
    
    // Aplicar movimiento
    if (keyStates['KeyW']) playerVelocity.add(getForwardVector().multiplyScalar(speedDelta));
    if (keyStates['KeyS']) playerVelocity.add(getForwardVector().multiplyScalar(-speedDelta));
    if (keyStates['KeyA']) playerVelocity.add(getSideVector().multiplyScalar(-speedDelta));
    if (keyStates['KeyD']) playerVelocity.add(getSideVector().multiplyScalar(speedDelta));
    
    // EJECUTAR ANIMACIÓN DE MOVIMIENTO
    if (!isGatheringMode) {
      // Asegurar que la animación se reproduzca
      if (currentAnimation !== animations[animationToPlay]) {
        playAnimation(animationToPlay);
      }
    }
  } else {
    // Si no hay movimiento, reproducir animación detenido
    if (currentAnimation && (currentAnimation === animations.walking || currentAnimation === animations.jogging)) {
      playAnimation('detenido');
    }
  }
  
  // Salto con animación
  if (playerOnFloor && keyStates['Space']) {
    playerVelocity.y = 4;
    // Ejecutar animación de salto
    playAnimation('jump');
  }
}

function getForwardVector() {
  camera.getWorldDirection(playerDirection);
  playerDirection.y = 0;
  playerDirection.normalize();
  return playerDirection;
}

function getSideVector() {
  camera.getWorldDirection(playerDirection);
  playerDirection.y = 0;
  playerDirection.normalize();
  playerDirection.cross(camera.up);
  return playerDirection;
}

function teleportPlayerIfOob() {
  if (camera.position.y <= -25) {
    playerCollider.start.set(0, 0.0, 0); // Empezar desde el nivel de la malla amarilla
    playerCollider.end.set(0, 0.3, 0); // Altura normal
    playerCollider.radius = 0.07;
    camera.position.copy(playerCollider.end);
    playerVelocity.set(0, 0, 0);
  }
}

// === Escenario GLB ===
const loader = new GLTFLoader().setPath('./models/gltf/');
loader.load('beautiful_city.glb', (gltf) => {
  scene.add(gltf.scene);
  
  // Crear una copia del modelo para el octree y ajustar su posición
  const octreeScene = gltf.scene.clone();
  octreeScene.position.y -= 0.2; // Bajar el octree 0.2 unidades para que esté exactamente al nivel del asfalto
  
  worldOctree.fromGraphNode(octreeScene);
  
  gltf.scene.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material.map) child.material.map.anisotropy = 4;
    }
  });
  const helper = new OctreeHelper(worldOctree);
  helper.visible = false;
  scene.add(helper);
  const gui = new GUI({ width: 100 });
  gui.add({ debug: false }, 'debug').onChange((value) => (helper.visible = value));
});

// === Loop principal ===
function animate() {
  const deltaTime = Math.min(0.05, clock.getDelta()) / STEPS_PER_FRAME;
  for (let i = 0; i < STEPS_PER_FRAME; i++) {
    controls(deltaTime);
    updatePlayer(deltaTime);
    teleportPlayerIfOob();
  }
  
  // Detectar basura cercana
  checkNearbyTrash();
  
  // Actualizar animaciones (SOLO APARIENCIA VISUAL)
  if (mixer) {
    mixer.update(deltaTime * STEPS_PER_FRAME);
  }
  
  // FORZAR posición del modelo independientemente de las animaciones
  if (playerModel) {
    const playerPosition = new THREE.Vector3().copy(playerCollider.end);
    playerPosition.y -= 0.15;
    
    // Establecer posición y rotación forzadamente
    playerModel.position.set(playerPosition.x, playerPosition.y, playerPosition.z);
    
    // Mantener rotación basada en movimiento
    if (playerVelocity.length() > 0.1) {
      const moveDirection = new THREE.Vector3().copy(playerVelocity).normalize();
      const angle = Math.atan2(moveDirection.x, moveDirection.z);
      playerModel.rotation.set(0, angle, 0);
    }
  }
  
  renderer.render(scene, camera);
  stats.update();
}
