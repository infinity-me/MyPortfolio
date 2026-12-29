import { createSky } from "./skyRenderer";

let update;
self.onmessage = ({ data }) => {
  if (data.surface) update = createSky(data.surface, true);
  else update(data);
};
