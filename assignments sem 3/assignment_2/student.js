const { emit } = require("cluster")
const EventEmitter = require("events")
const student = new EventEmitter()

student.on("login" , ()=> {
    console.log("loged in success")
});
student.on("logout" , ()=> {
    console.log("loged out success")
});
student.on("assignment" , ()=> {
    console.log("assignment submitted")
});
student.on("exit" , ()=> {
    console.log("Exiting the app....")
});

student.emit("login")
student.emit("logout")
student.emit("assignment")
student.emit("exit")
