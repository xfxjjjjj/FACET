const BEEF = 'Beef';
const CHOCOLATE = 'Dark Chocolate';
const LAMB = 'Lamb & Mutton';
const COFFEE = 'Coffee';
const CRUSTACEANS = 'Crustaceans (farmed)';
const CHEESE = 'Cheese';
const FISH = 'Fish (farmed)';
const PIG = 'Pig Meat';
const POULTRY = 'Poultry Meat';
const OLIVE = 'Olive Oil';
const EGGS = 'Eggs';
const RICE = 'Rice';
const RAPSEED = 'Rapseed Oil';
const SUNFLOWER = 'Sunflower Oil';
const SUGAR = 'Cane Sugar';
const TOFU = 'Tofu';
const MILK = 'Milk';
const OAT = 'Oatmeal';
const TOMATOES = 'Tomatoes';
const PULSES = 'Other Pulses'
const MAIZE = 'Maize';
const WHEAT = 'Wheat & Rye';
const BERRIES = 'Berries & Grapes';
const BARLEY = 'Barley';
const OFRUIT = 'Other Fruit';
const SOYMILK = 'Soy milk';
const PEAS = 'Peas';
const BANANAS = 'Bananas';
const OVEGETABLES = 'Other Vegetables';
const BRASSICAS = 'Brassicas';
const ONIONS = 'Onions & Leaks';
const POTATOES = 'Potatoes';
const NUTS = 'Nuts';
const APPLES = 'Apples';
const ROOTVEG = 'Root Vegetables';
const CITRUS = 'Citrus Fruit';

const LRED = 'Red meat';
const LSTARCH = 'Starchy vegetables';
const LPOULTRY = 'Poultry';
const LDAIRY = 'Dairy foods';
const LFISH = 'Fish';
const LVEG = 'Vegetables';
const LFRUIT = 'Fruit';
const LLEGUMES = 'Legumes';
const LGRAINS = 'Whole grains';
const LNUTS = 'Nuts';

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

const averageFoodPerDay = 1800;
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


function drawEmissionsDoughnut(canvas, data) {

    let totalEmissions = data.reduce((acc, food) =>
            acc + parseFloat(food['Emissions (kgCO2e)'] === "" ? 0 : food['Emissions (kgCO2e)']), 0
    );
    console.log(totalEmissions);

    const parsedData = {
        labels: [''], // table.map(item => item.name),
        datasets: data.map((item, index) => {
                    return {
                        label: item.Name,
                        data: [item['Emissions (kgCO2e)']],
                        backgroundColor: getColorFor(item.Name),
                    };
                }).sort((a, b) => a.data[0] - b.data[0]),
        // {
        //     label: 'Emissions',
        //     data: table.map(item => item.amount),
        //     backgroundColor: table.map((_, index) => colors[index % colors.length]),
        //     // hoverOffset: 50
        // },
    };

    const config = {
        type: 'bar',
        data: parsedData,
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
                    stacked: true,
                    max: totalEmissions,
                    grid: {
                        display: false,
                    },
                },
                y: {
                    stacked: true,
                    grid: {
                        display: false,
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
                    text: 'Greenhouse gas emissions by food',
                    font: {
                        size: 25
                    }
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

function getColorFor(name) {
    let color = colors[name];
    return color === undefined ? "#FFFFFF" : color;
}

function drawRadarLancet(canvas, lancetComparedData) {

    const data = lancetComparedData;

    const config = {
        type: 'polarArea',
        data: {
            labels: data.map(item => item.name),
            datasets: [{
                label: '% of EAT-Lancet recommendation',
                data: data.map(item => item.value),
                backgroundColor: data.map(item => hexToRgba(getColorFor(item.name), 0.8)),
            }]
        },
        options: {
            // cutout: '50%',
            responsive: true,
            scales: {
                r: {
                    // type: 'logarithmic',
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
                    text: 'Consumption vs. Planetary Boundaries',
                    font: {
                        size: 15
                    }

                }
            },
        },
    };

    new Chart(
        canvas,
        config
    );
}

function drawEmissionsOverTime(canvas, data) {

    const foodNames = Object.keys(colors);

    const datasets = foodNames.map(foodName => ({
        label: foodName,
        data: data.map(timeObj => {
            const foundEntry = timeObj.data.find(entry => entry.Name == foodName);
            return foundEntry === undefined ? null : foundEntry['Emissions (kgCO2e)'];
        }),
        backgroundColor: getColorFor(foodName),
        fill: true,
    })).reverse();

    const config = {
        type: 'line',
        data: {
            labels: data.map(timeObj => timeObj.date),
            datasets: datasets,

        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Emissions over time',
                    font: {
                        size: 25
                    }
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

function drawHorizontalBar(canvas, _data) {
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

function drawNumberOfAnimals(canvas, data) {
    const parsedData = {
        labels: data.map(item => item.Name),
        datasets: [
            {
                label: 'Individuals',
                data: data.map(item => item['Number of animals']),
                borderColor: "#fcba00",
                backgroundColor: "#fcba00",
            },
        ]
    };

    const config = {
        type: 'bar',
        data: parsedData,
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
function calculateGrade(lancetPercentages) {
    // Threshholds of which food are within 50% of the EAT-Lancet recommendations
    // Grades: 0+ : F, 1+ : E, 3+ : D, 5+ : C, 7+ : B, 9+ : A (and none more than 200%)

    let within50 = lancetPercentages.filter(obj => obj.value <= 1.5 && obj.value >= 0.5).length;
    let within100above = lancetPercentages.filter(obj => obj.value <= 2.0).length;

    let out = { grade: '', within50: within50, within100above: within100above }

    if (within50 >= 9 && within100above >= 11) {
        out.grade = 'A';
    } else if (within50 >= 7) {
        out.grade = 'B';
    } else if (within50 >= 5) {
        out.grade = 'C';
    } else if (within50 >= 3) {
        out.grade = 'D';
    } else if (within50 >= 1) {
        out.grade = 'E';
    } else {
        out.grade = 'F';
    }

    return out;

}

function foodMass(name, data) {
    let f = data.find(obj => obj.Name == name);
    return f === undefined ? 0 : parseFloat(f["Mass (kg)"]);
}

(async function () {
    canvas = document.getElementById("emissionsByFood");

    // -- DATA PROCESSING --

    // Get UUID from URL
    let uuid = (new URL(window.location.href)).pathname.split("/")[2];
    console.log(uuid);
    // Get data from server
    let response = await axios.get("/data/" + uuid);
    console.log(response);

    // Data is array
    let data = response.data.data.sort((a, b) => a.date < b.date ? 1 : -1);
    let latest = data[0].data;
    console.log(latest);

    // Calculate lancet percentages
    const totalMass = latest.reduce((acc, m) =>
            acc + parseFloat(m["Mass (kg)"] === "" ? 0 : m["Mass (kg)"]), 0
    );
    console.log(totalMass);
    const comparisonAmounts = {
        'Red meat': (foodMass(BEEF, latest) + foodMass(LAMB, latest) + foodMass(PIG, latest)) / totalMass,
        'Starchy vegetables': foodMass(POTATOES, latest) / totalMass,
        'Eggs': foodMass(EGGS, latest) / totalMass,
        'Poultry': foodMass(POULTRY, latest) / totalMass,
        'Dairy foods': (foodMass(CHEESE, latest) + foodMass(MILK, latest)) / totalMass,
        'Fish': foodMass(FISH, latest) / totalMass,
        'Vegetables': (foodMass(TOMATOES, latest) + foodMass(OVEGETABLES, latest) + foodMass(BRASSICAS, latest) + foodMass(ONIONS, latest) + foodMass(ROOTVEG, latest)) / totalMass,
        'Fruit': (foodMass(BERRIES, latest) + foodMass(OFRUIT, latest) + foodMass(BANANAS, latest) + foodMass(APPLES, latest) + foodMass(CITRUS, latest)) / totalMass,
        'Legumes': (foodMass(PULSES, latest) + foodMass(TOFU, latest) + foodMass(SOYMILK, latest) + foodMass(PEAS, latest)) / totalMass,
        'Whole grains': (foodMass(RICE, latest) + foodMass(OAT, latest) + foodMass(MAIZE, latest) + foodMass(WHEAT, latest) + foodMass(BARLEY, latest)) / totalMass,
        'Nuts': foodMass(NUTS, latest) / totalMass,
    };
    console.log("Food groups:");
    console.log(comparisonAmounts);

    const lancetPercentages = Object.entries(comparisonAmounts).map(([k, v]) => {
        return {
            name: k,
            value: v * averageFoodPerDay / eatAmounts[k]
        }
    });

    // Use data in graphs
    for (e of document.getElementsByClassName("emissionsByFood")) {
        console.log(e);
        drawEmissionsDoughnut(e, data[0].data);
    }
    for (e of document.getElementsByClassName("radarLancet")) {
        console.log(e);
        drawRadarLancet(e, lancetPercentages);
    }
    for (e of document.getElementsByClassName("emissionsOverTime")) {
        console.log(e);
        drawEmissionsOverTime(e, data.reverse());
    }
    // for (e of document.getElementsByClassName("emissionsByStrategy")) {
    //     console.log(e);
    //     drawHorizontalBar(e, data[0].data);
    // }
    for (e of document.getElementsByClassName("animalCounts")) {
        console.log(e);
        drawNumberOfAnimals(e, data[0].data);
    }

    // Assemble scorecard
    // Hardcoded for now
    let grade = calculateGrade(lancetPercentages);

    let grades = ["A", "B", "C", "D", "E", "F"]
    for (let e of document.getElementsByClassName("score-container")) {

        // e.innerHTML = ` \
        // <p id="grade-explain"><span id="grade">${grade.grade}</span><span class="institution-name"></span> was near the EAT-Lancet recommendations \
        // for ${grade.within50} foods, scoring a ${grade.grade} overall.</p> \
        // `;

        let grade_description = `<span class="institution-name"></span> was near the EAT-Lancet recommendations \
            for ${grade.within50} foods, scoring a ${grade.grade} overall.</p>`

        // A B C D E F
        let paragraph = document.createElement("p")
        let grade_hold = document.createElement("div")
        grade_hold.id = "grade_hold"
        for (let grade_i of grades) {
            if (grade_i !== grade.grade) {
                grade_hold.innerHTML += "<span class='grade'>" + grade_i + "</span>"
            } else {
                grade_hold.innerHTML += "<span class='achievedGrade'>" + grade_i + "</span>"
            }
        }

        paragraph.appendChild(grade_hold)
        paragraph.innerHTML += grade_description

        e.appendChild(paragraph)
    }


    // Get title from metadata
    let name = 'INSTITUTION NAME';
    fetch('/r/' + uuid + '/metadata.json')
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        console.log(data);
        name = data.name
        // Replace institution-name with the one provided
        let elems = document.getElementsByClassName("institution-name");
        for (var i = 0; i < elems.length; i++) {
            elems[i].innerHTML = data.name;
        }})
    .catch(error => console.error('Failed to fetch data:', error));

})();