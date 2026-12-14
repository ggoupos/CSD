if (!isLoggedIn("admin"))
    window.location.replace("/project/login.html");

async function loadUsers() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'admin');
    let { users, dogCount, catCount, income, keeperCount, ownerCount } = await sendXhr(xhr);
    income = parseInt(income);

    google.charts.load('current', {'packages':['corechart']});
    google.charts.setOnLoadCallback(() => {
        const speciesData = new google.visualization.DataTable();
        speciesData.addColumn('string', 'Species');
        speciesData.addColumn('number', 'Instances');
        speciesData.addRows([
            ['Dogs', parseInt(dogCount)],
            ['Cats', parseInt(catCount)]
        ]);

        const speciesChart = new google.visualization.PieChart(window.speciesChart);
        speciesChart.draw(speciesData, { title: 'Species' });

        const userData = new google.visualization.DataTable();
        userData.addColumn('string', 'Type');
        userData.addColumn('number', 'Instances');
        userData.addRows([
            ['Owner', parseInt(ownerCount)],
            ['Keeper', parseInt(keeperCount)]
        ]);

        const userChart = new google.visualization.PieChart(window.userChart);
        userChart.draw(userData, { title: 'Users' });

        const incomeData = new google.visualization.DataTable();
        incomeData.addColumn('string', 'Party');
        incomeData.addColumn('number', 'Number');
        incomeData.addRows([
            ['App', income * 0.15],
            ['Keeper', income * 0.85]
        ]);

        const incomeChart = new google.visualization.PieChart(window.incomeChart);
        incomeChart.draw(incomeData, { title: 'Income' });
    });

    for (const user of users) {
        const row = userTable.tBodies[0].insertRow(-1);
        row.insertCell(-1).innerText = user.username;
        row.insertCell(-1).innerText = user.firstName
        row.insertCell(-1).innerText = user.lastName;
        const actionsCell = row.insertCell(-1);

        const deleteButton = document.createElement('button');
        deleteButton.classList.add('btn', 'btn-sm', 'btn-danger');
        deleteButton.innerHTML = '<i class="fa fa-trash-o" aria-hidden="true"></i>';
        actionsCell.appendChild(deleteButton);

        deleteButton.addEventListener('click', async () => {
            const xhr = new XMLHttpRequest();
            const query = new URLSearchParams({ username: user.username });
            xhr.open('DELETE', `admin?${query}`);
            await sendXhr(xhr);

            location.reload();
        });
    }
}

loadUsers();
