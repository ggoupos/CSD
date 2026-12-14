function handleFromDateChanged() {
    toDate.value ||= fromDate.value;
    if (fromDate.value > toDate.value)
        toDate.value = fromDate.value;
}

function handleToDateChanged() {
    fromDate.value ||= toDate.value;
    if (toDate.value < fromDate.value)
        fromDate.value = toDate.value;
}

function getSortingFunction(distances, durations) {
    switch(sortBy.value) {
        case "distance":
            return (a, b) => distances[a.index] - distances[b.index];
        case "time":
            return (a, b) => durations[a.index] - durations[b.index];
        case "price":
            return (a, b) => a.price - b.price;
        default:
            return (a, b) => a.index - b.index;
    }
}

let coordinates = { latitude: 0, longitude: 0 };
let keepersTableBody = null;
async function handleSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.target);

    const keeperXhr = new XMLHttpRequest();
    keeperXhr.open('GET', 'keepers/available?' + new URLSearchParams(data));
    keeperXhr.setRequestHeader('Content-Type','application/x-www-form-urlencoded');
    const keepers = await sendXhr(keeperXhr);

    keepersTableBody?.remove();
    keepersTableBody = keepersTable.createTBody();

    const distanceXhr = new XMLHttpRequest();
    distanceXhr.open('GET', 'https://trueway-matrix.p.rapidapi.com/CalculateDrivingMatrix?' + new URLSearchParams({
        origins: `${coordinates.latitude},${coordinates.longitude}`,
        destinations: keepers.map(k => `${k.latitude},${k.longitude}`).join(';')
    }));
    distanceXhr.setRequestHeader('X-RapidAPI-Key', '45d57b58dfmsh3fd62335895e007p1821ffjsn38ce958e742f');
    distanceXhr.setRequestHeader('X-RapidAPI-Host', 'trueway-matrix.p.rapidapi.com');

    const { distances: [distances], durations: [durations] } = await sendXhr(distanceXhr);

    for (let i = 0; i < keepers.length; i++)
        keepers[i].index = i;

    keepers.sort(getSortingFunction(distances, durations));

    for (const keeper of keepers) {
        const row = keepersTableBody.insertRow(-1);

        row.insertCell(-1).innerText = keeper.username;
        row.insertCell(-1).innerText = keeper.price + '€';
        const actionCell = row.insertCell(-1);

        const requestButton = document.createElement('button');
        requestButton.classList.add('btn', 'btn-sm', 'btn-success');
        requestButton.innerHTML = '<i class="fa fa-paper-plane-o" aria-hidden="true"></i>';
        requestButton.onclick = async () => {
            let notes = prompt("Do you any extra notes?", "No");
            if (notes == null) return;

            const bookingXhr = new XMLHttpRequest();
            bookingXhr.open('POST', 'bookings');
            await sendXhr(bookingXhr, {
                keeper_id: keeper.id,
                fromDate: data.get("fromDate"),
                toDate: data.get("toDate"),
                notes
            });

            location.replace('/project/bookings.html');
        }

        actionCell.appendChild(requestButton);
    }
}


async function loadCoordinates() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'owners');
    coordinates = await sendXhr(xhr);
}

loadCoordinates();