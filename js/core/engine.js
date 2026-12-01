export async function loadEngine(){try{return await import('../../vendor/three.module.js')}catch{return await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js')}}
