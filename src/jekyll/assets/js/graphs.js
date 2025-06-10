const colors = {
    'Beef': 
    '#F04F6C',
    'Dark Chocolate': 
    '#EF4754',
    'Lamb & Mutton': 
    '#EF443F',
    'Coffee': 
    '#EE4F37',
    'Crustaceans (farmed)': 
    '#ED5C2F',
    'Cheese': 
    '#EC6A28',
    'Fish (farmed)': 
    '#EC7A20',
    'Pig Meat': 
    '#EB8B18',
    'Poultry Meat': 
    '#EA9D10',
    'Olive Oil': 
    '#EAB108',
    'Eggs': 
    '#E9C700',
    'Rice': 
    '#E5DC00',
    'Rapseed Oil': 
    '#D1E100',
    'Sunflower Oil': 
    '#B5DD00',
    'Cane Sugar': 
    '#9AD800',
    'Tofu': 
    '#80D400',
    'Milk': 
    '#67D000',
    'Oatmeal': 
    '#4FCC00',
    'Tomatoes': 
    '#38C800',
    'Other Pulses': 
    '#21C300',
    'Maize': 
    '#0CBF00',
    'Wheat & Rye': 
    '#00BB09',
    'Berries & Grapes': 
    '#00B71C',
    'Other Fruit': 
    '#00B32F',
    'Soy milk': 
    '#00AF41',
    'Peas': 
    '#00AA52',
    'Bananas': 
    '#00A662',
    'Other Vegetables': 
    '#00A271',
    'Brassicas': 
    '#009E7F',
    'Onions & Leaks': 
    '#009A8C',
    'Potatoes': 
    '#009296',
    'Nuts': 
    '#007F91',
    'Apples': 
    '#006C8D',
    'Root Vegetables': 
    '#005A89',
    'Citrus Fruit': 
    '#004985',


    'Red meat': '#F04F6C',
    'Starchy vegetables': '#009296',
    'Poultry': '#EA9D10',
    'Dairy foods': '#67D000',
    'Fish': '#EC7A20',
    'Vegetables': '#00A271',
    'Fruit': '#00B32F',
    'Legumes': '#21C300',
    'Whole grains': '#E5DC00',
    'Nuts': '#007F91',
}

// Fix units in real data of course!
const emissionsTable = [
    { name: 'Beef', amount: 398.4 },
    { name: 'Dark Chocolate', amount: 0.0 },
    { name: 'Lamb & Mutton', amount: 151.9 },
    { name: 'Coffee', amount: 264.4 },
    { name: 'Crustaceans (farmed)', amount: 39.1 },
    { name: 'Cheese', amount: 23.1 },
    { name: 'Fish (farmed)', amount: 130.5 },
    { name: 'Pig Meat', amount: 233.7 },
    { name: 'Poultry Meat', amount: 423.0 },
    { name: 'Olive Oil', amount: 6.8 },
    { name: 'Eggs', amount: 46.2 },
    { name: 'Rice', amount: 40.8 },
    { name: 'Rapseed Oil', amount: 8.5 },
    { name: 'Sunflower Oil', amount: 90.5 },
    { name: 'Cane Sugar', amount: 5.5 },
    { name: 'Tofu', amount: 1.4 },
    { name: 'Milk', amount: 394.7 },
    { name: 'Oatmeal', amount: 1.6 },
    { name: 'Tomatoes', amount: 36.6 },
    { name: 'Other Pulses', amount: 24.0 },
    { name: 'Maize', amount: 9.9 },
    { name: 'Wheat & Rye', amount: 14.4 },
    { name: 'Berries & Grapes', amount: 2.6 },
    { name: 'Other Fruit', amount: 50.9 },
    { name: 'Soy milk', amount: 0.1 },
    { name: 'Peas', amount: 9.5 },
    { name: 'Bananas', amount: 8.0 },
    { name: 'Other Vegetables', amount: 11.4 },
    { name: 'Brassicas', amount: 4.3 },
    { name: 'Onions & Leaks', amount: 5.2 },
    { name: 'Potatoes', amount: 44.3 },
    { name: 'Nuts', amount: 0.5 },
    { name: 'Apples', amount: 1.1 },
    { name: 'Root Vegetables', amount: 5.9 },
    { name: 'Citrus Fruit', amount: 0.9 },
];

const eatAmounts = {
    'Red meat': 14,
    'Starchy vegetables': 50,
    'Eggs': 13,
    'Poultry': 29,
    'Dairy foods': 250,
    'Fish': 28,
    'Vegetables': 300,
    'Fruit': 200,
    'Legumes': 75,
    'Whole grains': 232,
    'Nuts': 50,
};

const totalMass = 540520;
const averageFoodPerDay = 1800;
const comparisonAmounts = {
    'Red meat': (6000 + 3825 + 18991) / totalMass,
    'Starchy vegetables': (96231) / totalMass,
    'Eggs': (9896) / totalMass,
    'Poultry': (42876) / totalMass,
    'Dairy foods': (979 + 125223) / totalMass,
    'Fish': (9570) / totalMass,
    'Vegetables': (17543 + 21427 + 8346 + 10470 + 13954) / totalMass,
    'Fruit': (1668 + 48383 + 9257 + 2504 + 2373) / totalMass,
    'Legumes': (13446 + 453 + 132 + 9729) / totalMass,
    'Whole grains': (9160 + 664 + 5825 + 9165 + 18) / totalMass,
    'Nuts': (1246) / totalMass,
};

const lancetPercentages = Object.entries(comparisonAmounts).map(([k, v]) => {
    return { 
        name: k, 
        value: v * averageFoodPerDay / eatAmounts[k]
    }
});

// Helper to convert hex to rgba
function hexToRgba(hex, alpha) {
    // Remove '#'
    hex = hex.replace(/^#/, '');
    // Parse r, g, b
    let bigint = parseInt(hex, 16);
    let r = (bigint >> 16) & 255;
    let g = (bigint >> 8) & 255;
    let b = bigint & 255;
    return `rgba(${r},${g},${b},${alpha})`;
}


function drawEmissionsDoughnut(canvas) {
    const DATA_COUNT = 5;
    const NUMBER_CFG = { count: DATA_COUNT, min: 0, max: 100 };

    const data = {
        labels: [''], // table.map(item => item.name),
        datasets: emissionsTable.map((item, index) => {
                    return {
                        label: item.name,
                        data: [item.amount],
                        backgroundColor: colors[item.name],
                    };
                }).reverse(),
        // {
        //     label: 'Emissions',
        //     data: table.map(item => item.amount),
        //     backgroundColor: table.map((_, index) => colors[index % colors.length]),
        //     // hoverOffset: 50
        // },
    };

    const config = {
        type: 'bar',
        data: data,
        options: {
            // cutout: '50%',
            responsive: true,
            indexAxis: 'y',
            elements: {
                bar: {
                    borderWidth: 0,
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
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                    },
                    display: false,
                },
                title: {
                    display: true,
                    text: 'Greenhouse gas emissions by food'
                }
            },
        },
    };


    // canvas.style.width = '60em';
    // canvas.style.height = '20em';

    new Chart(
        canvas,
        config
    );
}

function drawRadarLancet(canvas) {

    const data = lancetPercentages;

    const config = {
        type: 'polarArea',
        data: {
            labels: data.map(item => item.name),
            datasets: [{
                label: '% of EAT-Lancet recommendation',
                data: data.map(item => item.value),
                backgroundColor: data.map(item => hexToRgba(colors[item.name], 0.8)),
            }]
        },
        options: {
            // cutout: '50%',
            responsive: true,
            scales: {
                r: {
                    min: 0,
                    max: 3,
                    ticks: {
                        stepSize: 1,
                        callback: function(value) {
                            return value === 1 ? '1.0' : '';
                        }
                    },
                    grid: {
                        color: function(context) {
                            return context.tick.value === 1 ? '#888' : 'transparent';
                        }
                    },
                }
            },
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                    },
                    display: false,
                },
                title: {
                    display: true,
                    text: 'Imperial vs. EAT-Lancet recommendations'
                }
            },
        },
    };

    new Chart(
        canvas,
        config
    );
}

function drawEmissionsOverTime(canvas) {

    const data = [
        {time: '2023', data: emissionsTable},
        {time: '2024', data: emissionsTable.map(obj => {return {name: obj.name, amount: obj.amount * 0.8}})}
    ];

    const foodNames = emissionsTable.map(food => food.name);

    const datasets = foodNames.map(foodName => ({
        label: foodName,
        data: data.map(timeObj => {
            const foundEntry = timeObj.data.find(entry => entry.name === foodName);
            return foundEntry ? foundEntry.amount : null;
        }),
        backgroundColor: colors[foodName],
        fill: true,
    })).reverse();

    const config = {
        type: 'line',
        data: {
            labels: data.map(timeObj => timeObj.time),
            datasets: datasets,
            
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Emissions over time'
                },
                legend: {
                    display: false,
                },
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Time'
                    },
                },
                y: {
                    stacked: true,
                    title: {
                    display: true,
                    text: 'Emissions'
                    }
                }
            },
            elements: {
                // Hide everything except the fill
                point: {
                    radius: 0
                },
                line: {
                    borderWidth: 0,
                }
            },
        }
    };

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

// Helper to calculate the grade
function calculateGrade() {
    // Threshholds of which food are within 50% of the EAT-Lancet recommendations
    // Grades: 0+ : F, 1+ : E, 3+ : D, 5+ : C, 7+ : B, 9+ : A (and none more than 200%)

    let within50 = lancetPercentages.filter(obj => obj.value <= 1.5 && obj.value >= 0.5).length;
    let within100above = lancetPercentages.filter(obj => obj.value <= 2.0).length;

    if (within50 >= 9 && within100above >= 11) {
        return 'A';
    } else if (within50 >= 7) {
        return 'B';
    } else if (within50 >= 5) {
        return 'C';
    } else if (within50 >= 3) {
        return 'D';
    } else if (within50 >= 1) {
        return 'E';
    } else {
        return 'F';
    }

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
        console.log(e);
        drawEmissionsDoughnut(e);
    }
    for (e of document.getElementsByClassName("radarLancet")) {
        console.log(e);
        drawRadarLancet(e);
    }
    for (e of document.getElementsByClassName("emissionsOverTime")) {
        console.log(e);
        drawEmissionsOverTime(e);
    }
    for (e of document.getElementsByClassName("emissionsByStrategy")) {
        console.log(e);
        drawHorizontalBar(e);
    }
    for (e of document.getElementsByClassName("animalCounts")) {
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
    let grade = calculateGrade();
    for (e of document.getElementsByClassName("score-container")) {
        e.innerHTML = ` \
        <h3 id="grade">${grade}</h3> \
        <p>institution-name was within the EAT-Lancet recommendations \
        for 4 foods, scoring a ${grade} overall.</p> \
        `;
    }

})();