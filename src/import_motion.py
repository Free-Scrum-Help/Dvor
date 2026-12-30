"""Retarget CMU subject 35 walking/jogging into Dvor compact animation curves.
Input: BVH files 35_01.bvh and 35_25.bvh from Bruce Hahne conversion.
Source: https://mocap.cs.cmu.edu/ (free for game use; no standalone resale).
Run: python src/import_motion.py /path/35_01.bvh /path/35_25.bvh
"""
import re,sys,json
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation

def read_bvh(path):
 s=open(path).read().replace('\r','');h,m=s.split('MOTION');tokens=re.findall(r'[^\s{}]+|[{}]',h)
 nodes=[];idx=0;offset=0
 def parse(parent=None):
  nonlocal idx,offset
  kind=tokens[idx];idx+=1
  if kind=='End':
   idx+=1;name='End'
  else:name=tokens[idx];idx+=1
  assert tokens[idx]=='{';idx+=1
  j=len(nodes);nodes.append(dict(name=name,parent=parent,off=None,channels=[],start=offset))
  while tokens[idx]!='}':
   k=tokens[idx];idx+=1
   if k=='OFFSET':nodes[j]['off']=np.array([float(x) for x in tokens[idx:idx+3]]);idx+=3
   elif k=='CHANNELS':
    n=int(tokens[idx]);idx+=1;nodes[j]['channels']=tokens[idx:idx+n];idx+=n;nodes[j]['start']=offset;offset+=n
   elif k in ('JOINT','End'):idx-=1;parse(j)
   else:raise ValueError(k)
  idx+=1
 idx=1;parse()
 data=np.array([[float(x) for x in l.split()] for l in m.strip().split('\n')[2:]])
 n=len(data);p=np.zeros((n,len(nodes),3));rot=np.zeros((n,len(nodes),3,3))
 for j,b in enumerate(nodes):
  off=np.broadcast_to(b['off'],(n,3)).copy();cs=b['channels'];a=data[:,b['start']:b['start']+len(cs)]
  angles=[];axes=[]
  for k,c in enumerate(cs):
   if c.endswith('position'):off[:, 'XYZ'.index(c[0])]+=a[:,k]
   else:axes.append(c[0]);angles.append(a[:,k])
  r=Rotation.from_euler(''.join(axes),np.array(angles).T,degrees=True).as_matrix() if angles else np.broadcast_to(np.eye(3),(n,3,3))
  if b['parent'] is None:p[:,j]=off;rot[:,j]=r
  else:
   k=b['parent'];p[:,j]=p[:,k]+np.einsum('nij,nj->ni',rot[:,k],off);rot[:,j]=rot[:,k]@r
 names=[b['name'] for b in nodes]
 return names,p,rot
def project(names,p):
 idx=names.index
 root=p[:,idx('Hips')]
 direct=root[-1]-root[0];direct[1]=0;direct/=np.linalg.norm(direct)
 side=np.cross([0,1,0],direct)
 if np.mean((p[:,idx('LeftUpLeg')]-p[:,idx('RightUpLeg')])@side)>0:side=-side
 axes=np.array([side,[0,1,0],direct]).T
 q=p@axes
 q-=q[0,0]
 return q,axes

def make_clip(path,first,last,stance):
 names,p,_=read_bvh(path);q,_=project(names,p);idx=names.index
 q=q[first:last+1]
 root=q[:,0];legs=(np.linalg.norm(q[0,idx('LeftLeg')]-q[0,idx('LeftUpLeg')])+np.linalg.norm(q[0,idx('LeftFoot')]-q[0,idx('LeftLeg')]))
 scale=.791/legs
 distance=(root[-1,2]-root[0,2])*scale
 phases=(root[:,2]-root[0,2])/(root[-1,2]-root[0,2])
 # Record leg positions and arm directions in a common heading frame.
 floor=np.percentile(q[:,[idx('LeftToeBase'),idx('RightToeBase')],1],5)
 def norm(a):return a/np.linalg.norm(a,axis=1,keepdims=True)
 features=[]
 for side in ['Left','Right']:
  ankle=q[:,idx(side+'Foot')];toe=q[:,idx(side+'ToeBase')];d=toe-ankle
  rel=(ankle-root)*scale
  pitch=-np.arctan2(d[:,1],d[:,2])-.22
  clear=np.maximum(0,(toe[:,1]-floor)*scale)
  upper=norm(q[:,idx(side+'ForeArm')]-q[:,idx(side+'Arm')]);lower=norm(q[:,idx(side+'Hand')]-q[:,idx(side+'ForeArm')])
  features.append(np.column_stack([rel[:,0],rel[:,2],clear,pitch,upper,lower]))
 hips=q[:,idx('RightUpLeg')]-q[:,idx('LeftUpLeg')]
 shoulders=q[:,idx('RightArm')]-q[:,idx('LeftArm')]
 chest=q[:,idx('Spine1')]-q[:,idx('LowerBack')]
 body=np.column_stack([np.arctan2(-hips[:,2],hips[:,0]),np.arctan2(hips[:,1],hips[:,0]),np.arctan2(-shoulders[:,2],shoulders[:,0]),np.arctan2(chest[:,2],chest[:,1]),-np.arctan2(chest[:,0],chest[:,1]),(root[:,1]-np.mean(root[:,1]))*scale,(root[:,0]-np.linspace(root[0,0],root[-1,0],len(root)))*scale])
 # Remove endpoint drift while retaining the human asymmetry and timing.
 out=[]
 for a in [*features,body]:
  a=a-(a[-1]-a[0])*phases[:,None]
  b=np.column_stack([np.interp(np.arange(64)/64,phases,a[:,i]) for i in range(a.shape[1])])
  # A small symmetric filter across the loop avoids capture noise and joins.
  b=.12*np.roll(b,1,axis=0)+.76*b+.12*np.roll(b,-1,axis=0)
  out.append(np.round(b,5).tolist())
 return {'length':round(distance,3),'stance':stance,'left':out[0],'right':out[1],'body':out[2]}

if __name__=='__main__':
 walk=make_clip(sys.argv[1],144,278,.59)
 run=make_clip(sys.argv[2],15,100,.39)
 Path('src/gait-data.js').write_text('// CMU Graphics Lab motions 35_01 and 35_25; retargeted curves. See README.\nconst capturedGait='+json.dumps({'walk':walk,'run':run},separators=(',',':'))+';\n')
 print('Stride lengths:',walk['length'],run['length'])
