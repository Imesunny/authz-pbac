// import React from "react";
// import VideoJS from "./videoJS";

// // src: "÷http://localhost:8080/live/stream1.m3u8",
// const Camera = () => {
//   const playerRefs = React.useRef<{ [key: string]: any }>({});

//   const videoSources = [
//     {
//       id: "1",
//       src: "https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8",
//     },
//     {
//       id: "2",
//       src: "https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8",
//     },
//     {
//       id: "3",
//       src: "http://content.jwplatform.com/manifests/vM7nH0Kl.m3u8",
//     },
//   ];

//   const handlePlayerReady = (player: any, id: string) => {
//     playerRefs.current[id] = player;

//     player.on("waiting", () => {
//       console.log(`Player ${id} is waiting`);
//     });

//     player.on("dispose", () => {
//       console.log(`Player ${id} will dispose`);
//     });
//   };

//   return (
//     <div
//       style={{
//         display: "grid",
//         gap: "16px",
//         gridTemplateColumns: "repeat(2,1fr)",
//       }}
//     >
//       {videoSources.map(({ id, src }) => (
//         <div key={id}>
//           <h3 style={{ marginBottom: "10px" }}>Camera {id}</h3>
//           <VideoJS
//             options={{
//               autoplay: true,
//               controls: true,
//               responsive: true,
//               fluid: true,
//               sources: [{ src, type: "application/x-mpegURL" }],
//             }}
//             onReady={(player: any) => handlePlayerReady(player, id)}
//           />
//         </div>
//       ))}
//     </div>
//   );
// };

// export default Camera;

import React from "react";
import VideoJS from "./videoJS";
import "./style.scss";

const Camera = () => {
  const playerRefs = React.useRef<{ [key: string]: any }>({});

  const videoSources = [
    {
      id: "1",
      src: "/videos/sample.mp4", // Place your MP4 file in the public folder
      type: "video/mp4",
    },
    {
      id: "2",
      src: "/videos/sample.mp4",
      type: "video/mp4",
    },
  ];

  const handlePlayerReady = (player: any, id: string) => {
    playerRefs.current[id] = player;

    player.on("waiting", () => {
      console.log(`Player ${id} is waiting`);
    });

    player.on("dispose", () => {
      console.log(`Player ${id} will dispose`);
    });
  };

  return (
    <div className="video-container">
      {videoSources.map(({ id, src, type }) => (
        <div key={id}>
          <h3 style={{ marginBottom: "10px" }}>Cam {id}</h3>
          {/* <VideoJS
            options={{
              autoplay: true,
              controls: true,
              responsive: true,
              fluid: true,
              sources: [{ src, type }],
            }}
            onReady={(player: any) => handlePlayerReady(player, id)}
          /> */}
          <VideoJS
            options={{
              autoplay: true,
              controls: true,
              loop: true,
              responsive: true,
              fluid: false, // Set fluid to false when using fixed height
              sources: [{ src, type }],
            }}
            height={300} // You can pass number or string like '300px'
            onReady={(player: any) => handlePlayerReady(player, id)}
          />
        </div>
      ))}
    </div>
  );
};

export default Camera;
