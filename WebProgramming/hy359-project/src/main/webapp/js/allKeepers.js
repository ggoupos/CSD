async function loadKeepers() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'keepers');
    const keepers = await sendXhr(xhr);

    for (const keeper of keepers) {
        const row = keepersTable.tBodies[0].insertRow(-1);
        row.insertCell(-1).innerText = keeper.username;
    }
}

loadKeepers();