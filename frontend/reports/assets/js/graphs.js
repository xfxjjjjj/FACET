function drawDoughnut(canvas) {
    const DATA_COUNT = 5;
    const NUMBER_CFG = { count: DATA_COUNT, min: 0, max: 100 };

    const table = [
        { label: 'Dairy Cheese', amount: 1200 },
        { label: 'Dairy Milk', amount: 800 },
        { label: 'Beef', amount: 300 },
        { label: 'Pork', amount: 300 },
        { label: 'Chicken', amount: 300 },
        { label: 'Dairy Butter', amount: 300 },
        { label: 'Turkey', amount: 300 },
    ]

    const colors = [
        '#FF4000',
        '#E35212',
        '#C76424',
        '#AB7636',
        '#8F8848',
        '#739A5A',
        '#54AB6A'
    ]

    const data = {
        labels: table.map(item => item.label),
        datasets: [
            {
                label: 'Supply chain',
                data: table.flatMap(item =>
                    [
                        item.amount * 4,
                        item.amount * 1,
                        item.amount * 0.5
                    ]
                ),
                backgroundColor: table.flatMap((_, index) =>
                    [
                        colors[index % colors.length],
                        colors[index % colors.length],
                        colors[index % colors.length]
                    ]
                ),
                hoverOffset: 4
            },
            {
                label: 'Something',
                data: table.map(item => item.amount),
                backgroundColor: table.map((_, index) => colors[index % colors.length]),
                hoverOffset: 4
            },
        ]
    };

    Chart.defaults.font.size = 36;

    const config = {
        type: 'doughnut',
        data: data,
        options: {
            cutout: '50%',
            responsive: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        // This more specific font property overrides the global property
                        font: {
                            family: 'Arial',
                            size: 14
                        }
                    },
                },
                title: {
                    display: true,
                    text: 'Proportion of GHC Emissions'
                }
            }
        },
    };


    canvas.style.width = '60em';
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

    const colors = [
        '#FF4000',
        '#E35212',
        '#C76424',
        '#AB7636',
        '#8F8848',
        '#739A5A',
        '#54AB6A'
    ]

    const data = {
        labels: DATA_SUBSTITUTE.map(item => item.title),
        datasets: [
            {
                label: 'Original',
                data: DATA_SUBSTITUTE.map(item => item.original),
                borderColor: colors[0],
                backgroundColor: colors[0],
            },
            {
                label: 'Dataset 2',
                data: DATA_SUBSTITUTE.map(item => item.new),
                borderColor: colors[4],
                backgroundColor: colors[4],
            }
        ]
    };

    Chart.defaults.font.size = 36;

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

    Chart.defaults.font.size = 36;

    new Chart(
        canvas,
        config
    );
}

(async function () {
    const data = [
        { year: 2010, count: 10 },
        { year: 2011, count: 20 },
        { year: 2012, count: 15 },
        { year: 2013, count: 25 },
        { year: 2014, count: 22 },
        { year: 2015, count: 30 },
        { year: 2016, count: 28 },
    ];

    new Chart(document.getElementById("myChart"), {
        type: "line",
        data: {
            labels: data.map((row) => row.year),
            datasets: [
                {
                    label: "Acquisitions by year",
                    data: data.map((row) => row.count),
                },
            ],
        },
        options: {
            responsive: false,
        },
    });
})();
