const {fetch: origFetch} = window;
window.fetch = async (...args) => {
  const response = await origFetch(...args);
  
 
  response
    .clone()
    .json()
    .then(body => {
        if(response.headers.get('content-type').includes('json')){
            log_fetch(args[0].url, JSON.stringify(body));
        }
        
    })
    .catch(err => {})
  ;
    
  return response;
  
  /* or mock the response: */
//   return {
//     ok: true,
//     status: 200,
//     json: async () => ({
//       userId: 1,
//       id: 1,
//       title: "Mocked!!",
//       completed: false
//     })
//   };
};

function log_fetch(url, body){
    let textarea = document.createElement('textarea');
    textarea.style.display = 'none';
    textarea.classList.add('fetch-logger');
    textarea.setAttribute('fetch-url', url);
    textarea.value = body;
    document.body.append(textarea);
}

console.log('injected watch_fetch');