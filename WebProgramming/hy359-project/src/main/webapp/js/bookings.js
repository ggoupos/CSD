if (!isLoggedIn())
    location.replace("/project/login.html");

if (isLoggedIn("admin"))
    location.replace("/project/admin.html");

if (!isLoggedIn("owners"))
    makeBookingButton.style.display = 'none';

async function setBookingStatus(id, status) {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', 'bookings');
    await sendXhr(xhr, { id, status });

    location.reload();
}

let messagesContainer = chatModal.querySelector(".modal-body");

function addMessageBubble(message) {
    const bubble = document.createElement('div');
    bubble.classList.add('card');
    if (message.user_id === getCookie("id"))
        bubble.classList.add('text-bg-primary', 'text-end');

    const body = document.createElement('div');
    body.classList.add('card-body');
    body.innerText = message.text;

    const footer = document.createElement('div');
    footer.classList.add('card-footer');
    footer.innerText = message.dateTime;

    bubble.appendChild(body);
    bubble.appendChild(footer);

    messagesContainer.appendChild(bubble);
}

async function loadMessages(bookingId) {
    messagesContainer.replaceWith(messagesContainer = document.createElement('div'))
    messagesContainer.classList.add('modal-body');

    const xhr = new XMLHttpRequest();
    xhr.open('GET', `messages?bookingId=${bookingId}`);
    const messages = await sendXhr(xhr);
    messages.forEach(addMessageBubble);
}

async function handleMessageSubmit(e) {
    e.preventDefault();

    const data = new FormData(e.target);
    sendMessage(data);
    return false;

}

async function sendMessage(data){
    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'messages');
    xhr.setRequestHeader('Content-type','application/x-www-form-urlencoded');

    await sendXhr(xhr, new URLSearchParams(data).toString());

    location.reload();
    return false;
}

async function loadBookings() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'bookings');
    const bookings = await sendXhr(xhr);

    makeBookingButton.disabled = bookings.some(b => b.status === 'requested');
    console.log(bookings.some(b => b.status === 'requested'));

    for (const booking of bookings) {
        const row = bookingTable.tBodies[0].insertRow(-1);

        row.insertCell(-1).innerText = booking.username;
        row.insertCell(-1).innerText = booking.fromDate;
        row.insertCell(-1).innerText = booking.toDate;
        row.insertCell(-1).innerText = capitalize(booking.status);
        const actionCell = row.insertCell(-1);

        const actionContainer = document.createElement('div');
        actionContainer.classList.add('action-strip');
        actionCell.appendChild(actionContainer);

        const chatButton = document.createElement('a');
        chatButton.href = "/project/chat.html"
        chatButton.classList.add('btn', 'btn-sm', 'btn-primary');
        chatButton.innerHTML = '<i class="fa fa-comment-o" aria-hidden="true"></i>';
        chatButton.dataset.bsToggle = "modal";
        chatButton.dataset.bsTarget = "#chatModal";
        chatButton.onclick = () => {
            loadMessages(booking.id);
            chatBookingId.value = booking.id;
            chatText.value = "";
        }

        const finishButton = document.createElement('button');
        finishButton.classList.add('btn', 'btn-sm', 'btn-dark');
        finishButton.innerHTML = '<i class="fa fa-flag-checkered" aria-hidden="true"></i>';
        finishButton.onclick = () => setBookingStatus(booking.id, "finished");

        const rateButton = document.createElement('button');
        rateButton.classList.add('btn', 'btn-sm', 'btn-success');
        rateButton.innerHTML = '<i class="fa fa-star-o" aria-hidden="true"></i>';
        rateButton.dataset.bsToggle = "modal";
        rateButton.dataset.bsTarget = "#rateModal";
        rateButton.onclick = () => {
            score5.checked = true;
            reviewBookingId.value = booking.id;
            reviewText.value = "";
        }

        const acceptButton = document.createElement('button');
        acceptButton.classList.add('btn', 'btn-sm', 'btn-success');
        acceptButton.innerHTML = '<i class="fa fa-check" aria-hidden="true"></i>';
        acceptButton.onclick = () => setBookingStatus(booking.id, "accepted");

        const rejectButton = document.createElement('button');
        rejectButton.classList.add('btn', 'btn-sm', 'btn-danger');
        rejectButton.innerHTML = '<i class="fa fa-times" aria-hidden="true"></i>';
        rejectButton.onclick = () => setBookingStatus(booking.id, "rejected");

        const petButton = document.createElement('a');
        petButton.classList.add('btn', 'btn-sm', 'btn-primary');
        petButton.innerHTML = '<i class="fa fa-paw" aria-hidden="true"></i>\n';
        petButton.href = "/project/pets.html?bookingId=" + booking.id;

        if (booking.status === 'accepted')
            actionContainer.appendChild(chatButton);

        if (isLoggedIn("owners")) {
            if (booking.status === 'accepted')
                actionContainer.appendChild(finishButton);
            else if (booking.status === 'finished')
                actionContainer.appendChild(rateButton);
        }

        if (isLoggedIn("keepers") && booking.status === 'requested') {
            actionContainer.appendChild(acceptButton);
            actionContainer.appendChild(rejectButton);
        }

        if (isLoggedIn("keepers") && booking.status === 'accepted') {
            actionContainer.appendChild(petButton);
        }

    }
}

loadBookings();