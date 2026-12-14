window.onload = function (){
    isLoggedIn();
};

var type = "";

function loginPOST(event) {
    event.preventDefault();
    var xhr = new XMLHttpRequest();
    xhr.onload = function () {
        if (xhr.readyState === 4 && xhr.status === 200) {
            console.log("success");
            document.getElementById("error").innerHTML = "";
            document.getElementById('loginForm').style.display = 'none';
            document.getElementById('success').innerHTML = 'Login successful!';
            document.getElementById('logout').style.display = 'block';
            document.getElementById('showInfo').style.display = 'block';

            type = xhr.responseText;
            localStorage.setItem("type", type);
            console.log(type);

        } else if (xhr.status !== 200) {
            $("#error").html("Wrong Credentials");
            document.getElementById("error").innerHTML = "Wrong username or password";
        }
    };
    var data = $('#loginForm').serialize();
    localStorage.setItem("loginData", data);
    console.log(data);
    xhr.open('POST', 'LoginUser');
    xhr.setRequestHeader('Content-type','application/x-www-form-urlencoded');
    xhr.send(data);
}

function isLoggedIn() {
    var xhr = new XMLHttpRequest();
    xhr.onload = function () {
    if (xhr.readyState === 4 && xhr.status === 200) {
        console.log("Still logged in");
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('success').innerHTML = 'Welcome back!';
        document.getElementById('logout').style.display = 'block';
        document.getElementById('showInfo').style.display = 'block';

        
        } else if (xhr.status !== 200) {
        console.log("NOT Still logged in");
        }
    };
    xhr.open('GET', 'isLoggedIn');
    xhr.send();
}

function logout(){
    var xhr = new XMLHttpRequest();
    xhr.onload = function () {
    if (xhr.readyState === 4 && xhr.status === 200) {
        location.reload();
    } else if (xhr.status !== 200) {
        alert('Request failed. Returned status of ' + xhr.status);
        }
    };
    xhr.open('POST', 'Logout');
    xhr.setRequestHeader('Content-type','application/x-www-form-urlencoded');
    xhr.send();
}

function getUser() {
    var xhr = new XMLHttpRequest();
    xhr.onload = function () {
        if (xhr.readyState === 4 && xhr.status === 200) {
            var userInfo = JSON.parse(xhr.responseText);
            
            if(type === "keeper"){
                document.getElementById('petKeeperForm').style.display = 'block';
                populateForm(userInfo, type);
            }
            else if (type === "owner"){
                document.getElementById('petOwnerForm').style.display = 'block';
                populateForm(userInfo, type);
            }
        } else if (xhr.status !== 200) {
             $("#ajaxContent").html("User not exists or incorrect password");
        }
    };
    var data = localStorage.getItem("loginData");
    type = localStorage.getItem("type");
    console.log(type);
    console.log(data);
    type = type.trim();
    if(type === "keeper"){
        xhr.open('GET', 'GetPetKeeper?'+data);
    }
    else if (type === "owner"){
        console.log("inside");
        xhr.open('GET', 'GetPetOwner?'+data);
    }
    xhr.setRequestHeader('Content-type','application/x-www-form-urlencoded');
    xhr.send();
}

function populateForm(userInfo, type){
      console.log("User Info: " + userInfo.username);
  if(type ==="keeper"){
      document.getElementById('usernamek').value = userInfo.username;
      document.getElementById('email').value = userInfo.email;
      document.getElementById('passwordk').value = userInfo.password;
      document.getElementById('firstname').value = userInfo.firstname;
      document.getElementById('lastname').value = userInfo.lastname;
      document.getElementById('birthdate').value = userInfo.birthdate;
      document.getElementById('gender').value = userInfo.gender;
      document.getElementById('job').value = userInfo.job;
      document.getElementById('country').value = userInfo.country;
      document.getElementById('city').value = userInfo.city;
      document.getElementById('address').value = userInfo.address;
      document.getElementById('lat').value = userInfo.lat;
      document.getElementById('lon').value = userInfo.lon;
      document.getElementById('telephone').value = userInfo.telephone;
      document.getElementById('personalpage').value = userInfo.personalpage;

      document.getElementById('property').value = userInfo.property;
      document.getElementById('propertydescription').value = userInfo.propertydescription;
      document.getElementById('catkeeper').value = userInfo.catkeeper;
      document.getElementById('dogkeeper').value = userInfo.dogkeeper;
      document.getElementById('catprice').value = userInfo.catprice;
      document.getElementById('dogprice').value = userInfo.dogprice;
  }
  else if (type === "owner"){
      document.getElementById('usernameo').value = userInfo.username;
      document.getElementById('emailo').value = userInfo.email;
      document.getElementById('passwordo').value = userInfo.password;
      document.getElementById('firstnameo').value = userInfo.firstname;
      document.getElementById('lastnameo').value = userInfo.lastname;
      document.getElementById('birthdateo').value = userInfo.birthdate;
      document.getElementById('gendero').value = userInfo.gender;
      document.getElementById('jobo').value = userInfo.job;
      document.getElementById('countryo').value = userInfo.country;
      document.getElementById('cityo').value = userInfo.city;
      document.getElementById('addresso').value = userInfo.address;
      document.getElementById('lato').value = userInfo.lat;
      document.getElementById('lono').value = userInfo.lon;
      document.getElementById('telephoneo').value = userInfo.telephone;
      document.getElementById('personalpageo').value = userInfo.personalpage;
  }
}

function savePetOwnerProfile(event){
    event.preventDefault();
    var formData = {};
    var formElements = document.getElementById("petOwnerForm").elements;
    for (var i = 0; i < formElements.length; i++) {
      if (formElements[i].name) {
        formData[formElements[i].name] = formElements[i].value;
      }
    }

    var jsonData = JSON.stringify(formData);
    
    console.log(jsonData);
    var xhr = new XMLHttpRequest();
    xhr.onload = function () {
    if (xhr.readyState === 4 && xhr.status === 200) {
            getUser();
            document.getElementById('success').innerHTML = 'Profile saved';

    } else if (xhr.status !== 200) {
        alert('Request failed. Returned status of ' + xhr.status);
        }
    };
    xhr.open('POST', 'SaveOwnerProfile');
    xhr.setRequestHeader('Content-type','application/json;charset=UTF-8');
    xhr.send(jsonData);
}

function savePetKeeperProfile(event){
    event.preventDefault();
    var formData = {};
    var formElements = document.getElementById("petKeeperForm").elements;
    for (var i = 0; i < formElements.length; i++) {
      if (formElements[i].name) {
        formData[formElements[i].name] = formElements[i].value;
      }
    }

    var jsonData = JSON.stringify(formData);
    
    console.log(jsonData);
    var xhr = new XMLHttpRequest();
    xhr.onload = function () {
    if (xhr.readyState === 4 && xhr.status === 200) {
            getUser();
            document.getElementById('success').innerHTML = 'Profile saved';

    } else if (xhr.status !== 200) {
        alert('Request failed. Returned status of ' + xhr.status);
        }
    };
    xhr.open('POST', 'SavePetKeeperProfile');
    xhr.setRequestHeader('Content-type','application/json;charset=UTF-8');
    xhr.send(jsonData);
}

