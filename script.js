function generateQR() {
    let name = document.getElementById("studentName").value;
    let roll = document.getElementById("rollNumber").value;

    if (name.trim() === "" || roll.trim() === "") {
        alert("Please enter name and roll number");
        return;
    }

    let qrData = JSON.stringify({ name, roll });

    document.getElementById("qrcode").innerHTML = "";
    new QRCode(document.getElementById("qrcode"), qrData);
}

function startCamera() {
    const reader = new Html5Qrcode("reader");

    Html5Qrcode.getCameras().then(cameras => {
        if (cameras.length > 0) {
            let camId = cameras[0].id;

            reader.start(
                camId,
                { fps: 10, qrbox: 250 },
                qrMessage => {
                    processQR(qrMessage);
                    reader.stop();
                },
                error => { }
            );
        } else {
            alert("No camera found!");
        }
    });
}

function scanImageQR() {
    let file = document.getElementById("qrImage").files[0];
    if (!file) return;

    const reader = new Html5Qrcode("reader");

    reader.scanFile(file, true)
        .then(qrMessage => {
            processQR(qrMessage);
        })
        .catch(err => {
            alert("Invalid QR Code Image!");
        });
}

function processQR(data) {
    try {
        let info = JSON.parse(data);

        let table = document.getElementById("attendanceTable");
        let row = table.insertRow(-1);

        row.insertCell(0).innerText = info.name;
        row.insertCell(1).innerText = info.roll;
        row.insertCell(2).innerText = new Date().toLocaleTimeString();

    } catch (e) {
        alert("Invalid QR Code!");
    }
}