function handleSubmit(e) {
    e.preventDefault();
    submit(new FormData(e.target));
    return false;
}

async function submit(data) {
    const request = {};
    data.forEach((value, key) => {
        request[key] = value;
    });

    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'pets');
    xhr.setRequestHeader('Content-type','application/json');

    await sendXhr(xhr, request);
    window.location.reload();
}