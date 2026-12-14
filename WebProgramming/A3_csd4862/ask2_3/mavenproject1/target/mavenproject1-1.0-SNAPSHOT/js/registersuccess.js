function loginInfo(){
    var parsedData = localStorage.login;
    console.log(parsedData);
    parsedData = parsedData.replace(/,/g, ',\n');
    document.getElementById("answer").innerText = parsedData;
 }


