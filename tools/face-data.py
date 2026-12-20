# Extract geometry only. Inputs are the local portrait and MediaPipe face_landmarker.task.
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import mediapipe as mp
import json
opt=vision.FaceLandmarkerOptions(base_options=python.BaseOptions(model_asset_path='face.task'))
with vision.FaceLandmarker.create_from_options(opt) as landmarker:
 image=mp.Image.create_from_file('public/portrait.jpeg')
 result=landmarker.detect(image)
 lm=result.face_landmarks[0]
 tess=vision.FaceLandmarksConnections.FACE_LANDMARKS_TESSELATION
 center=lm[168]
 d=lm[454].x-lm[234].x
 pos=[[round((p.x-center.x)/d,5),round((center.y-p.y)*image.height/image.width/d,5),round((center.z-p.z)/d,5)] for p in lm]
 idx=[e.start for e in tess]
 with open('face.json','w') as f: json.dump(dict(pos=pos,idx=idx),f,separators=(',',':'))
 print(len(tess),[pos[i] for i in (10,152,234,454,1,33,263)])
