const { readFile } = require("node:fs");

console.log("start")

const fs = require("fs")

fs.readFile("new_file.txt" ,()=>{
        setTimeout(()=>{
        console.log("setTimeout")
        },0);

        setImmediate(()=>{
            console.log("setImmediate")
        });
});

// process.nextTick(()=>{
//     console.log("process.nextTick")
// });