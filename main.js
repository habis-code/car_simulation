import * as THREE from 'three'; // generator canva
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'; // loader modelów

//tworzenie obiektu, który przetrzymuje mi wszystkie obiekty
const scene = new THREE.Scene(); 

//tworze kamere i ustawiam parametry fov, aspect, near, far
const camera = new THREE.PerspectiveCamera( 50, window.innerWidth / window.innerHeight, 0.1, 500 );

//obiekt do rysowania scen
const renderer = new THREE.WebGLRenderer();

let car = null; 
const keys = {w: false,s: false,a: false,d: false}

//nasłuchiwanie na klawisz 's' 
window.addEventListener('keydown', (e) => {
  if (keys.hasOwnProperty(e.key.toLowerCase())) keys[e.key.toLowerCase()] = true;
});

window.addEventListener('keyup', (e) => {
  if (keys.hasOwnProperty(e.key.toLowerCase())) keys[e.key.toLowerCase()] = false;
});


//ustawiam wielkość na jakiej wygeneruje mi obraz three.js
renderer.setSize( window.innerWidth, window.innerHeight );

//dodaje do HTML wygenerowany obraz
document.body.appendChild( renderer.domElement );

//obiekt do wczytywania modeli
const loader = new GLTFLoader() 

loader.load(
  './models/city.glb', // ścieżka do modelu
  (gltf) => { // załadowany już model
    gltf.scene.scale.set(0.01, 0.01, 0.01); // zmiana rozmiarów modelu
    const city = gltf.scene; // przypisanie obiektów modelu do zmiennej
    scene.add(city); // przesłanie obiektów do sceny
  },
  undefined, // info podczas ładowania modelu
  (err) => console.error(err) // bład kiedy model się nie załaduje
)

loader.load(
  './models/SimpleCar.glb',
  (gltf) => {
    gltf.scene.scale.set(0.5, 0.5, 0.5);
    car = gltf.scene;
    scene.add(car);
  },
  undefined,
  (err) => console.error(err)
)

//stworzenie i dodanie światła
const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(10, 10, 10);
scene.add(new THREE.AmbientLight(0xffffff, 0.6))
scene.add(dirLight);


//zmienne do prędkości, starcia i skrętu
let speed = 0;
let steer = 0;
let accelerating = false;

const ACCEL = 0.004;
const FRICTION = 0.98;
const MAX_SPEED = 0.3;

const STEER_ACCEL = 0.002;
const STEER_FRIC = 0.73;
const MAX_STEER = 0.06;


//główna funkcja animacji
function animate() {
  
  //wywoływanie funkcji animate 60 razy na sekunde
  requestAnimationFrame(animate) 

  //jeśli model auta się załadował to obliczamy fizykę auta
  if (car) {

    accelerating = false;

    if (keys.w) {
      speed -= ACCEL;
      accelerating = true;
    }
    if (keys.s) {
      speed += ACCEL;
      accelerating = true;
    }

    if (!accelerating) {
      speed *= FRICTION;
    }

    speed = THREE.MathUtils.clamp(speed, -MAX_SPEED, MAX_SPEED);

    if (keys.a) steer -= STEER_ACCEL;
    if (keys.d) steer += STEER_ACCEL;
    steer *= STEER_FRIC;
    steer = THREE.MathUtils.clamp(steer, -MAX_STEER, MAX_STEER);

    car.rotation.y += steer * speed * 10;
    car.translateZ(-speed);


    //tworze wektor o danych parametrzch by dodać to do wektora obiektu auto i dostać pozycje kamery za autem
    const cameraOffset = new THREE.Vector3(0, 5, -10);

    //
    const offset = cameraOffset.clone().applyQuaternion(car.quaternion);

    //
    const targetPos = car.position.clone().add(offset);

    //lerp zmniejsza mi krok dzięki czemu kamera sunnie płynnie za autem
    camera.position.lerp(targetPos, 0.1);

    //znowu wektor
    const carDirection = new THREE.Vector3(0, 0, -1); 
    carDirection.applyQuaternion(car.quaternion);
    camera.lookAt(car.position.clone().add(carDirection));

  }

  //rysowanie sceny
  renderer.render(scene, camera)
}

animate()
