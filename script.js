let menubar = true;
let currentsong = new Audio();
let songs;
let currFolder;

function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
}

async function getfolder() {
    let a = await fetch(`http://127.0.0.1:5500/songs/`);
    let response = await a.text();
    //console.log(response);

    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");
    Array.from(as).forEach(async e => {
        let hrefs = e.href.split("/songs/")[1];
        if (hrefs) {
            let jsonresponse = await fetch(`http://127.0.0.1:5500/songs/${hrefs}/info.json`);
            let jsondata = await jsonresponse.json();
            console.log(jsondata);

            const cardContainer = document.querySelector(".cardContainer");

            // Inner HTML
            cardContainer.innerHTML = cardContainer.innerHTML + `
                <div data-folder="${hrefs}" class="card">
                <div class="imgplaylist">
                    <div class="greenplaybutton">
                        <img src="greenplaybutton.svg" alt="">
                    </div>
                    <div class="cardimg-container"><img   aria-hidden="false" draggable="false" loading="lazy"
                        src="/songs/${hrefs}/cover.jfif" alt=""></div>
                </div>
                <h2>${jsondata.title}</h2>
                <p>${jsondata.description}</p>
                </div> `;
            //console.log(cardContainer.innerHTML);
        }
    })
}

async function getsongs(folder) {
    currFolder = folder;
    let a = await fetch(`http://127.0.0.1:5500/${folder}`);
    let response = await a.text();
    //console.log(response);
    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");
    //console.log(as);
    songs = [];
    for (let i = 0; i < as.length; i++) {
        const ele = as[i];
        if (ele.href.endsWith(".mp3")) {
            songs.push(ele.href.split(`/${folder}/`)[1]);
        }
    }

    playmusic(songs[0], true);
    //song load
    let songUL = document.querySelector(".leftmid").getElementsByTagName("ul")[0];
    songUL.innerHTML = "";
    for (const song of songs) {
        songUL.innerHTML += `<li data-song="${song}">
        <img src="music.svg" class="musicicon" alt="">
        <div class="info">
        <div>
        ${decodeURIComponent(song)}
        </div>
        </div>
        <div class="playnow">
        <img src="play.svg" alt="" class="playicon">
        </div>
        </li>`;
    }


    // attach an event to song
    Array.from(document.querySelector(".leftmid").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", element => {
            console.log(e.querySelector(".info").firstElementChild.innerHTML);
            playmusic(e.dataset.song);
        })
    });

    //return songs
}

const playmusic = (track, ispause = false) => {
    currentsong.pause();
    currentsong.src = `/${currFolder}/` + track;
    if (!ispause) {
        currentsong.play();
        document.querySelector("#resoplay").src = "pause.svg";
    } else {
        document.querySelector("#resoplay").src = "resoplay.svg";
    }

    document.querySelector(".songinfo").innerHTML
        = decodeURIComponent(track).replace(".mp3", "").
            replace("[NCS Release]", "").trim();
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";

    // console.log(document.querySelector(".songinfo").innerHTML);

}

async function main() {
    console.log("hello");
    // back to windowwidth for 1100px
    const mq = window.matchMedia("(min-width: 1100px)");
    mq.addEventListener("change", (e => {
        const ele = document.querySelector(".leftbody");
        ele.style.marginLeft = "4px";
        ele.style.transition = "all 1s";
        menubar = false;
    }));

    // menubar
    const menu = document.querySelector(".menuicon");
    menu.addEventListener("click", (e) => {
        if (menubar) {
            const ele = document.querySelector(".leftbody");
            ele.style.marginLeft = "4px";
            ele.style.transition = "all 1s";
            menubar = false;
        }
        else {
            const ele = document.querySelector(".leftbody");
            ele.style.marginLeft = "-350px";
            ele.style.transition = "all 1s";
            menubar = true;
        }
    })

    //cards making as playlist folder
    await getfolder();

    //getsongs
    await getsongs("songs/cs");


    // play pause button
    resoplay.addEventListener("click", e => {
        if (currentsong.paused) {
            currentsong.play();
            resoplay.src = "pause.svg";
        }
        else {
            currentsong.pause();
            resoplay.src = "resoplay.svg";
        }
    });

    //timebar movement on time
    currentsong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML = `${formatTime(currentsong.currentTime)} 
        / ${formatTime(currentsong.duration)}`;
        document.querySelector(".circle")
            .style.left = (currentsong.currentTime / currentsong.duration) * 100 + "%";
    })

    // add event at timebar to change time 
    document.querySelector(".timebar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width);
        document.querySelector(".circle").style.left
            = percent * 100 + "%";
        currentsong.currentTime = (currentsong.duration) * percent;
    })

    // prev button
    prev.addEventListener("click", e => {
        //console.log(currentsong.src.split(`/${currFolder}/`)[1]);
        let i = songs.findIndex(song => song === currentsong.src.split(`/${currFolder}/`)[1]);
        playmusic(songs[Math.max(0, i - 1)]);
    })

    // next button
    next.addEventListener("click", e => {
        //console.log(currentsong.src.split(`/${currFolder}/`)[1]);
        let i = songs.findIndex(song => song === currentsong.src.split(`/${currFolder}/`)[1]);
        if (i < songs.length - 1) playmusic(songs[i + 1]);
    })

    // load playlist on clicking card
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            console.log(e.dataset.folder);
            await getsongs(`songs/${e.dataset.folder}`);
            playmusic(songs[0]); // play first song on click on spotify card
        })
    })
}
main();``