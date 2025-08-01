let chart;

document.getElementById("btnBuscar").addEventListener("click", async () => {
    const montoCLP = Number(document.getElementById("montoCLP").value);
    const tipoMoneda = document.getElementById("moneda").value;
    const resultadoConversion = document.getElementById("resultado");

    try {
        const moneda = await obtenerDatosMoneda(tipoMoneda);
        const valorHoy = moneda.serie[0].valor;
        const conversion = (montoCLP / valorHoy);
        
        resultadoConversion.textContent = `Resultado: $${conversion.toFixed(2)} ${tipoMoneda}`;
        
        createChart(moneda, tipoMoneda);
    } 

    catch (error) {
        resultadoConversion.textContent = "No se pudo obtener los datos.";
        console.error("Error final:", error);
        }
});


function createChart(monedaData, tipoMoneda) {
    const ctx = document.getElementById('grafico').getContext('2d');

    if (chart) {
        chart.destroy();
    }

    const serie = monedaData.serie.slice(0, 10).reverse();
    const labels = serie.map(item =>
        new Date(item.fecha).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' })
    );
    const valores = serie.map(item => item.valor);

    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: `Historial últimos 10 días (${tipoMoneda})`,
                data: valores,
                borderColor: 'red',
                borderWidth: 2,
                pointRadius: 3,
            }],
        },
    });
}


async function obtenerDatosMoneda(tipoMoneda) {
        const apiUrl = `https://mindicador.cl/api/${tipoMoneda}`;
        const localJson = "mindicador.json";
    
    try {
        const respuesta = await fetch(apiUrl);
        if (!respuesta.ok) throw new Error("Error en la API");
        const data = await respuesta.json();
        console.log("Datos obtenidos desde API.");
        return data;
    } catch (error) {
        console.warn("Error al usar API, se están usando datos del archivo local.");
        const localResponse = await fetch(localJson);
        const localData = await localResponse.json();
        return localData[tipoMoneda];
        }
}