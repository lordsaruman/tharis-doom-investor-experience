// Same-origin tabs in the static Beta share one event loop per browser profile.
importScripts('service.js');
const hub=lobby();
setInterval(hub.tick,1000);
onconnect=event=>{
  const port=event.ports[0];
  port.onmessage=({data})=>{
    try {port.postMessage(hub.request(data.key,data.body))}
    catch(error){port.postMessage({error:error.message})}
  };
};
