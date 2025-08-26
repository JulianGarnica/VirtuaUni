const openChatButton = document.getElementById("openChatButton");
const chatWindow = document.getElementById("chatWindow");
const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const sendButton = document.getElementById("sendButton");
const closeChat = document.getElementById("closeChat");
const insertDataForm = document.getElementById("insertDataForm");
const insertDataButton = document.getElementById("insertDataButton");
const GlobitoTexto = document.getElementById("GlobitoTexto");

const btnTp1 = document.getElementById("btnTp1");
const btnTp2 = document.getElementById("btnTp2");
const btnTp3 = document.getElementById("btnTp3");
const btnTp4 = document.getElementById("btnTp4");

const url = "https://virtuauni-back.onrender.com/api";
const pruebas = false;

btnTp1.addEventListener("click", function () {
  insertDataForm.style.display = "none";
  const nombre = document.getElementById("nombre").value;
  const correo = document.getElementById("correo").value;
  const loadingMessageId = addLoadingIndicator();
  let idMensajero = localStorage.getItem("idMensajero");
  sendRequest(
    "Actualmente me encuentro en la oficina de Centro progresa, para prácticas profesionales. Dame información de acá. Sólo dame la información, no respondas nada más.",
    loadingMessageId,
    nombre,
    correo,
    idMensajero,
    true
  );
});

btnTp2.addEventListener("click", function () {
  insertDataForm.style.display = "none";
  const nombre = document.getElementById("nombre").value;
  const correo = document.getElementById("correo").value;
  const loadingMessageId = addLoadingIndicator();
  let idMensajero = localStorage.getItem("idMensajero");
  sendRequest(
    "Actualmente me encuentro en la oficina de Ing. de Sistemas, dame información de acá.  Sólo dame la información, no respondas nada más.",
    loadingMessageId,
    nombre,
    correo,
    idMensajero,
    true
  );
});

btnTp3.addEventListener("click", function () {
  insertDataForm.style.display = "none";
  const nombre = document.getElementById("nombre").value;
  const correo = document.getElementById("correo").value;
  const loadingMessageId = addLoadingIndicator();
  let idMensajero = localStorage.getItem("idMensajero");
  sendRequest(
    "Actualmente me encuentro el laboratorio de sistemas, dame información de acá.  Sólo dame la información, no respondas nada más.",
    loadingMessageId,
    nombre,
    correo,
    idMensajero,
    true
  );
});

btnTp4.addEventListener("click", function () {
  insertDataForm.style.display = "none";
  const nombre = document.getElementById("nombre").value;
  const correo = document.getElementById("correo").value;
  const loadingMessageId = addLoadingIndicator();
  let idMensajero = localStorage.getItem("idMensajero");
  sendRequest(
    "Actualmente me encuentro en la recepción, donde puedo hacer procesos administrativos, dame información de acá.  Sólo dame la información, no respondas nada más.",
    loadingMessageId,
    nombre,
    correo,
    idMensajero,
    true
  );
});

insertDataButton.addEventListener("click", function () {
  insertDataForm.style.display = "none";
  const nombre = document.getElementById("nombre").value;
  const correo = document.getElementById("correo").value;
  const loadingMessageId = addLoadingIndicator();
  // Simulación de respuesta automática del bot
  let idMensajero = localStorage.getItem("idMensajero");
  if (!pruebas) {
    sendRequest(
      "Hola, soy " + nombre + ", cuéntame de ti",
      loadingMessageId,
      nombre,
      correo,
      idMensajero,
      true
    );
  }
});

function enviarMsg(){
  const nombre = document.getElementById("nombre").value;
  const correo = document.getElementById("correo").value;
  const message = chatInput.value.trim();
  if (message) {
    addMessageToChat("Tú", message);
    chatInput.value = "";
    const loadingMessageId = addLoadingIndicator();
    // Simulación de respuesta automática del bot
    let idMensajero = localStorage.getItem("idMensajero");
    sendRequest(message, loadingMessageId, nombre, correo, idMensajero);
  }
}
// Función para enviar mensajes en el chat
sendButton.addEventListener("click", async function () {
  enviarMsg()
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    enviarMsg()
  }
});

// Agregar mensajes al chat
function addMessageToChat(sender, message, mostrarGlobito=false) {
  const messageElement = document.createElement("div");
  if (sender == "Tú") {
    messageElement.classList.add("messageUser");
  } else {
    messageElement.classList.add("messageBot");
  }

  message = message
    .replace(/\n\n/g, "</p><p>") // Doble salto de línea -> nuevo párrafo
    .replace(/\n/g, "<br>") // Salto de línea simple -> <br>

    // Convertir texto rodeado por ** en negrita
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")

    // Formatear listas numeradas (ejemplo: 1. Item)
    .replace(/(\d+)\.\s(.+)/g, "<li>$2</li>");

  messageElement.innerHTML = `<strong>${sender}:</strong> ${message}`;
  chatMessages.appendChild(messageElement);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  if(mostrarGlobito){
    GlobitoTexto.innerHTML = `<strong>${sender}:</strong> ${message}`;
  }
}

function addLoadingIndicator() {
  const loadingElement = document.createElement("div");
  loadingElement.classList.add("loading");
  loadingElement.textContent = "Minuni está pensando...";
  chatMessages.appendChild(loadingElement);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  // Retorna un ID para poder identificar y eliminar el indicador de cargando
  return loadingElement;
}

function removeLoadingIndicator(loadingElement) {
  chatMessages.removeChild(loadingElement);
}

function updateLoadingIndicator(loadingElement, message) {
  // Actualiza el texto del indicador de cargando con el mensaje parcial
  loadingElement.textContent = `El Minuni está pensando... ${message}`;
}

export async function sendRequest(
  userMessage,
  loadingElement,
  nombre = NaN,
  email = NaN,
  idMensajero = 1,
  mostrarGlobito = false
) {
  try {

    if (mostrarGlobito) {
      GlobitoTexto.innerHTML = "Estoy pensando en la información que te voy a dar... ¡Espérame un momento! 🤭";
    }

    let idChat = localStorage.getItem("idChatNew");
    let idRun = localStorage.getItem("idRun");
    // Enviar solicitud a la API
    const response = await fetch(url + "/stream", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-type": "application/json",
      },
      body: idChat
        ? JSON.stringify({ input: userMessage, idChat, nombre, email })
        : JSON.stringify({ input: userMessage, nombre, email }),
    });

    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    const jsonResponse = await response.json();
    console.log(jsonResponse);
    const botMessage = jsonResponse.message;
    const newChatId = jsonResponse.idChat;
    const idRunResponse = jsonResponse.idRun;
    if (newChatId) {
      localStorage.setItem("idChatNew", newChatId);
      localStorage.setItem("idRun", idRunResponse);
      prompt.idRun;
    }

    //updateLoadingIndicator(loadingElement, botMessage);

    // Eliminar el indicador de cargando y mostrar el mensaje final del bot
    removeLoadingIndicator(loadingElement);

    addMessageToChat("Minuni", botMessage, mostrarGlobito);
  } catch (error) {
    console.error("Error:", error);
    removeLoadingIndicator(loadingElement);
    addMessageToChat(
      "Error",
      "Error consultando al servidor, vuélvelo a intentar"
    );
  }
}
