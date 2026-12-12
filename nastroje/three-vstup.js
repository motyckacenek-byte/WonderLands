// Vstup pro zmenšenou knihovnu Three.js (js/vendor/three.min.js).
// Obsahuje jen třídy, které používá 3D kobka (js/kobka/scena3d.js).
// Když ve scena3d.js přidáte další import z three.min.js, doplňte ho sem a sestavte znovu:
//   npm install three@0.187.0 esbuild --no-save
//   npx esbuild nastroje/three-vstup.js --bundle --format=esm --minify --legal-comments=eof --outfile=js/vendor/three.min.js
export {
    WebGLRenderer,
    Scene,
    PerspectiveCamera,
    FogExp2,
    Color,
    Group,
    Mesh,
    Sprite,
    PlaneGeometry,
    BoxGeometry,
    CylinderGeometry,
    ExtrudeGeometry,
    Shape,
    Path,
    BufferGeometry,
    BufferAttribute,
    MeshStandardMaterial,
    MeshBasicMaterial,
    SpriteMaterial,
    PointLight,
    HemisphereLight,
    TextureLoader,
    CanvasTexture,
    RepeatWrapping,
    SRGBColorSpace,
    AdditiveBlending,
    ACESFilmicToneMapping,
    Vector2
} from "three";
