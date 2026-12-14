const responseCollapse = new bootstrap.Collapse("#responseCollapse", {toggle: false});

async function handleAsk(e) {
    responseCollapse.hide();
    e.target.disabled = true;
    spinner.style.display = 'initial';

    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'chatgpt');
    response.innerText = await sendXhr(xhr, query.value);

    spinner.style.display = null;
    e.target.disabled = false;
    responseCollapse.show();
}

async function loadPets(bookingId) {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'pets?bookingId=' + bookingId);
    const pets = await sendXhr(xhr);

    for (const pet of pets) {
        const row = petsTable.tBodies[0].insertRow(-1);
        row.insertCell(-1).innerText = pet.name;
        row.insertCell(-1).innerText = pet.type;
        row.insertCell(-1).innerText = pet.breed;
        row.insertCell(-1).innerText = pet.gender;
        row.insertCell(-1).innerText = pet.birthYear;
        row.insertCell(-1).innerText = pet.weight;
        const actionCell = row.insertCell(-1);

        const chatGPTButton = document.createElement('button');
        chatGPTButton.classList.add('btn', 'btn-sm', 'btn-primary');
        chatGPTButton.innerHTML = '<i class="fa fa-share-square-o" aria-hidden="true"></i>\n';
        chatGPTButton.dataset.bsToggle = 'modal';
        chatGPTButton.dataset.bsTarget = '#chatGPTModal';
        chatGPTButton.onclick = async() => {
            document.querySelectorAll('[data-id="species"]').forEach(el => el.innerText = pet.type);
            document.querySelectorAll('[data-id="breed"]').forEach(el => el.innerText = pet.breed);
            query.value = "";
            responseCollapse.hide();
        }

        actionCell.appendChild(chatGPTButton);
    }
}

const urlParams = new URLSearchParams(window.location.search);
loadPets(urlParams.get("bookingId"));

for (const suggestion of suggestions.children) {
    suggestion.addEventListener('click', () => {
        query.value = suggestion.innerText;
    });
}