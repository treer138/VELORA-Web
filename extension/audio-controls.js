// VELORA Web uses the four device modes built into the processor.
globalThis.veloraAudio = {
 names: globalThis.veloraDeviceTypes,
 resolve(settings) {
  const id = settings.soundDevice;
  const device = Object.hasOwn(this.names,id) ? id : 'speaker';
  return {device,studio:{model:'',filters:[]}};
 }
};
