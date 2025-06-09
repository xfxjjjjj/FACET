const colors = [
    '#FF4000',
    '#FF9A00',
    '#FFF400',
    '#BFD02D',
    '#7FAC5A',
    '#3F8887',
    '#0064B2'
]

function drawEmissionsDoughnut(canvas) {
    const DATA_COUNT = 5;
    const NUMBER_CFG = { count: DATA_COUNT, min: 0, max: 100 };

    const table = [
        { name: 'Cheese', amount: 1200 },
        { name: 'Milk', amount: 800 },
        { name: 'Beef', amount: 300 },
        { name: 'Pork', amount: 300 },
        { name: 'Chicken', amount: 300 },
        { name: 'Dairy Butter', amount: 300 },
        { name: 'Turkey', amount: 300 },
    ]

    const data = {
        labels: table.map(item => item.name),
        datasets: [
            {
                label: 'Emissions',
                data: table.map(item => item.amount),
                backgroundColor: table.map((_, index) => colors[index % colors.length]),
                hoverOffset: 50
            },
        ]
    };

    const config = {
        type: 'doughnut',
        data: data,
        options: {
            cutout: '50%',
            responsive: true,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                    },
                },
                title: {
                    display: true,
                    text: 'Proportion of GHC Emissions'
                }
            }
        },
    };


    // canvas.style.width = '60em';
    // canvas.style.height = '20em';

    new Chart(
        canvas,
        config
    );
}

function drawHorizontalBar(canvas) {
    const DATA_SUBSTITUTE = [
        {
            title: 'Beef',
            original: 50,
            new: 40,
        },
        {
            title: 'Pork',
            original: 50,
            new: 40,
        },
        {
            title: 'Eggs',
            original: 50,
            new: 40,
        }
    ]

    const data = {
        labels: ['Before', 'After'],
        datasets: [
            {
                label: 'Pork',
                data: [25, 23],
                borderColor: colors[4],
                backgroundColor: colors[4],
            },
            {
                label: 'Eggs',
                data: [10, 20],
                borderColor: colors[2],
                backgroundColor: colors[2]
            },
            {
                label: 'Beef',
                data: [100, 50],
                borderColor: colors[0],
                backgroundColor: colors[0],
            }
        ]
    };

    const config = {
        type: 'bar',
        data: data,
        options: {
            indexAxis: 'y',
            elements: {
                bar: {
                    borderWidth: 2,
                }
            },
            scales: {
                x: {
                    stacked: true
                },
                y: {
                    stacked: true
                }
            },
            responsive: true,
            plugins: {
                legend: {
                    position: 'right',
                },
                title: {
                    display: true,
                    text: 'Impact of substitutions'
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            // let label = context.dataset.label || '';

                            // if (label) {
                            //     label += ': ';
                            // }
                            // var dataItem = data.datasets[tooltipItem.datasetIndex].data[tooltipItem.index];
                            var value = context.dataset.data[context.dataIndex]
                            console.log(value)

                            let label = value + ' CO2';
                            return label;
                        }
                    }
                }
            }

        }
    };

    new Chart(
        canvas,
        config
    );
}

function drawNumberOfAnimals(canvas) {
    const DATA = [
        {
            species: 'Chickens',
            amount: 3061
        },
        {
            species: 'Pigs',
            amount: 80
        },
        {
            species: 'Lambs',
            amount: 75
        },
        {
            species: 'Cows',
            amount: 14
        }
    ]

    const data = {
        labels: DATA.map(item => item.species),
        datasets: [
            {
                label: 'Individuals',
                data: DATA.map(item => item.amount),
                borderColor: "#fcba00",
                backgroundColor: "#fcba00",
            },
        ]
    };

    const config = {
        type: 'bar',
        data: data,
        plugins: [ChartDataLabels],
        options: {
            indexAxis: 'y',
            elements: {
                bar: {
                    borderWidth: 2,
                }
            },
            scales: {
                x: {
                    display: false
                },
            },
            responsive: true,
            plugins: {
                datalabels: {
                    anchor: 'end',
                    align: 'end',
                    // color: 'black',
                    font: {
                        weight: 'bold'
                    }
                },
                title: {
                    display: true,
                    text: 'Number of Animals Consumed Per Year'
                },
                legend: {
                    display: false
                },
            }
        }
    }

    new Chart(
        canvas,
        config
    );
}

(async function () {
    canvas = document.getElementById("emissionsByFood");

    // -- DATA PROCESSING --

    // Get UUID from URL
    let uuid = (new URL(window.location.href)).pathname.split("/")[2];
    console.log(uuid);
    // Get data from server
    // let response = await axios.get("/data/" + uuid);
    // console.log(response);
    // let data = response.data.data;

    // let arrayData = Array.from(data);
    // console.log(arrayData);

    // Use data in graphs
    for (e of document.getElementsByClassName("emissionsByFood")) {
        console.log("Making graph!");
        console.log(e);
        drawEmissionsDoughnut(e);
    }
    for (e of document.getElementsByClassName("emissionsByStrategy")) {
        console.log("Making graph!");
        console.log(e);
        drawHorizontalBar(e);
    }
    for (e of document.getElementsByClassName("animalCounts")) {
        console.log("Making graph!");
        console.log(e);
        drawNumberOfAnimals(e);
    }

    // Get title from metadata
    // fetch('/r/' + uuid + '/metadata.json')
    // .then(response => {
    //     if (!response.ok) {
    //         throw new Error(`HTTP error! Status: ${response.status}`);
    //     }
    //     return response.json();
    // })
    // .then(data => {
    //     console.log(data);
    //     // Replace institution-name with the one provided
    //     let elems = document.getElementsByClassName("institution-name");
    //     for (var i = 0; i < elems.length; i++) {
    //         elems[i].innerHTML = data.name;
    //     }})
    // .catch(error => console.error('Failed to fetch data:', error));

    // Assemble scorecard
    // Hardcoded for now
    

})();