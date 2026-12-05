const form = document.querySelector('form[action="/enviar"]')
const nomeInput = document.getElementById("nome")

function validarNome() {
    const partes = nomeInput.value.trim().split(/\s+/)

    if (partes.length < 2) {
        nomeInput.setCustomValidity("Por favor, digite seu nome e sobrenome.")
    } else if (partes.some((parte) => parte.length < 2)) {
        nomeInput.setCustomValidity("O nome e o sobrenome devem ter pelo menos 2 caracteres cada.")
    } else {
        nomeInput.setCustomValidity("")
    }
}


nomeInput.addEventListener("input", validarNome);


form.addEventListener("submit", (event) => {
    validarNome()
    if (!nomeInput.checkValidity()) {
        event.preventDefault()
        nomeInput.reportValidity()
    }
})