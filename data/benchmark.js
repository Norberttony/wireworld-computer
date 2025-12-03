setTimeout(function(){
    let s;

    let total = 10000;
    let size = 10000000;

    let array1 = new Uint8ClampedArray(size);
    
    console.log("Uint8ClampedArray.from");
    s = performance.now();
    for (let i = 0; i < total; i++){
        Uint8ClampedArray.from(array1);
    }
    console.log(performance.now() -s);

    console.log("Uint8ClampedArray.slice");
    s = performance.now();
    for (let i = 0; i < total; i++){
        array1.slice();
    }
    console.log(performance.now() -s);

    console.log("new Uint8ClampedArray");
    s = performance.now();
    for (let i = 0; i < total; i++){
        new Uint8ClampedArray(array1);
    }
    console.log(performance.now() -s);
}, 1000);

/*Sets and arrays
setTimeout(function(){
    let s;

    let total = 10000;
    let width = 10000;

    let array1 = [];
    for (let i = 0; i < width; i++){
        array1.push(i);
    }

    //new Set(iterable)
    console.log("new Set(iterable)");
    s = performance.now();
    for (let i = 0; i < total; i++){
        new Set(array1);
    }
    console.log(performance.now() -s);

    console.log("Create array");
    s = performance.now();
    for (let i = 0; i < total; i++){
        let j = [];
    }
    console.log(performance.now() -s);

    console.log("Create Uint8Array");
    s = performance.now();
    for (let i = 0; i < total; i++){
        let j = new Uint8Array(10000);
    }
    console.log(performance.now() -s);
}, 1000);
*/

/*1D array vs 2D array
setTimeout(function(){
    let size = 1;
    let total = 10000000;
    let start;

    let array2 = [];
    let width = size;
    for (let i = 0; i < size *width; i++){
        array2[i] = 0;
    }

    console.log("1D Array GET value");
    start = performance.now();
    for (let i = 0; i < total; i++){
        array2[Math.floor(50/10) +50 %10];
    }
    console.log("Took: " +(performance.now() -start));

    console.log("1D Array SET value");
    start = performance.now();
    for (let i = 0; i < total; i++){
        array2[Math.floor(50/10) +50 %10] = 0;
    }
    console.log("Took: " +(performance.now() -start));

    let array1 = [];
    for (let i = 0; i < size; i++){
        array1[i] = [];
        for (let j = 0; j < size; j++){
            array1[i] = 0;
        }
    }

    console.log("2D Array GET value");
    start = performance.now();
    for (let i = 0; i < total; i++){
        array1[0][0];
    }
    console.log("Took: " +(performance.now() -start));

    console.log("2D Array SET value");
    start = performance.now();
    for (let i = 0; i < total; i++){
        array1[0][0] = 4;
    }
    console.log("Took: " +(performance.now() -start));
}, 1000);
*/