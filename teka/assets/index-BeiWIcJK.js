var Wc=Object.defineProperty;var Xc=(i,e,t)=>e in i?Wc(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var se=(i,e,t)=>Xc(i,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=t(s);fetch(s.href,r)}})();/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ya="170",Li={ROTATE:0,DOLLY:1,PAN:2},Ri={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},qc=0,yo=1,Yc=2,ja=1,Yl=2,bn=3,zn=0,Bt=1,Mt=2,On=0,Di=1,bo=2,Mo=3,So=4,jc=5,Jn=100,Kc=101,Zc=102,$c=103,Jc=104,Qc=200,eh=201,th=202,nh=203,ta=204,na=205,ih=206,sh=207,rh=208,ah=209,oh=210,lh=211,ch=212,hh=213,uh=214,ia=0,sa=1,ra=2,ki=3,aa=4,oa=5,la=6,ca=7,jl=0,dh=1,fh=2,Bn=0,ph=1,mh=2,gh=3,Kl=4,_h=5,vh=6,xh=7,Zl=300,Fi=301,Oi=302,ha=303,ua=304,hr=306,Yt=1e3,ti=1001,da=1002,an=1003,yh=1004,Ss=1005,dn=1006,vr=1007,ni=1008,En=1009,$l=1010,Jl=1011,us=1012,Ka=1013,ii=1014,Mn=1015,vs=1016,Za=1017,$a=1018,Bi=1020,Ql=35902,ec=1021,tc=1022,rn=1023,nc=1024,ic=1025,Ii=1026,zi=1027,sc=1028,Ja=1029,rc=1030,Qa=1031,eo=1033,Js=33776,Qs=33777,er=33778,tr=33779,fa=35840,pa=35841,ma=35842,ga=35843,_a=36196,va=37492,xa=37496,ya=37808,ba=37809,Ma=37810,Sa=37811,wa=37812,Ea=37813,Ta=37814,Aa=37815,Ra=37816,Pa=37817,Ca=37818,La=37819,Da=37820,Ia=37821,nr=36492,Ua=36494,Na=36495,ac=36283,ka=36284,Fa=36285,Oa=36286,bh=3200,Mh=3201,oc=0,Sh=1,Fn="",xt="srgb",Hi="srgb-linear",ur="linear",ht="srgb",ui=7680,wo=519,wh=512,Eh=513,Th=514,lc=515,Ah=516,Rh=517,Ph=518,Ch=519,Eo=35044,To="300 es",Sn=2e3,sr=2001;class oi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const s=this._listeners[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const n=this._listeners[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const It=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ao=1234567;const is=Math.PI/180,ds=180/Math.PI;function li(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(It[i&255]+It[i>>8&255]+It[i>>16&255]+It[i>>24&255]+"-"+It[e&255]+It[e>>8&255]+"-"+It[e>>16&15|64]+It[e>>24&255]+"-"+It[t&63|128]+It[t>>8&255]+"-"+It[t>>16&255]+It[t>>24&255]+It[n&255]+It[n>>8&255]+It[n>>16&255]+It[n>>24&255]).toLowerCase()}function Rt(i,e,t){return Math.max(e,Math.min(t,i))}function to(i,e){return(i%e+e)%e}function Lh(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Dh(i,e,t){return i!==e?(t-i)/(e-i):0}function ss(i,e,t){return(1-t)*i+t*e}function Ih(i,e,t,n){return ss(i,e,1-Math.exp(-t*n))}function Uh(i,e=1){return e-Math.abs(to(i,e*2)-e)}function Nh(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function kh(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Fh(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Oh(i,e){return i+Math.random()*(e-i)}function Bh(i){return i*(.5-Math.random())}function zh(i){i!==void 0&&(Ao=i);let e=Ao+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Gh(i){return i*is}function Hh(i){return i*ds}function Vh(i){return(i&i-1)===0&&i!==0}function Wh(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Xh(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function qh(i,e,t,n,s){const r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),u=r((e-n)/2),d=a((e-n)/2),f=r((n-e)/2),m=a((n-e)/2);switch(s){case"XYX":i.set(o*h,l*u,l*d,o*c);break;case"YZY":i.set(l*d,o*h,l*u,o*c);break;case"ZXZ":i.set(l*u,l*d,o*h,o*c);break;case"XZX":i.set(o*h,l*m,l*f,o*c);break;case"YXY":i.set(l*f,o*h,l*m,o*c);break;case"ZYZ":i.set(l*m,l*f,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Ai(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function kt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const Ct={DEG2RAD:is,RAD2DEG:ds,generateUUID:li,clamp:Rt,euclideanModulo:to,mapLinear:Lh,inverseLerp:Dh,lerp:ss,damp:Ih,pingpong:Uh,smoothstep:Nh,smootherstep:kh,randInt:Fh,randFloat:Oh,randFloatSpread:Bh,seededRandom:zh,degToRad:Gh,radToDeg:Hh,isPowerOfTwo:Vh,ceilPowerOfTwo:Wh,floorPowerOfTwo:Xh,setQuaternionFromProperEuler:qh,normalize:kt,denormalize:Ai};class fe{constructor(e=0,t=0){fe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Rt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ze{constructor(e,t,n,s,r,a,o,l,c){Ze.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){const h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],m=n[8],_=s[0],g=s[3],p=s[6],A=s[1],M=s[4],x=s[7],N=s[2],C=s[5],P=s[8];return r[0]=a*_+o*A+l*N,r[3]=a*g+o*M+l*C,r[6]=a*p+o*x+l*P,r[1]=c*_+h*A+u*N,r[4]=c*g+h*M+u*C,r[7]=c*p+h*x+u*P,r[2]=d*_+f*A+m*N,r[5]=d*g+f*M+m*C,r[8]=d*p+f*x+m*P,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,m=t*u+n*d+s*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/m;return e[0]=u*_,e[1]=(s*c-h*n)*_,e[2]=(o*n-s*a)*_,e[3]=d*_,e[4]=(h*t-s*l)*_,e[5]=(s*r-o*t)*_,e[6]=f*_,e[7]=(n*l-c*t)*_,e[8]=(a*t-n*r)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(xr.makeScale(e,t)),this}rotate(e){return this.premultiply(xr.makeRotation(-e)),this}translate(e,t){return this.premultiply(xr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const xr=new Ze;function cc(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function rr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Yh(){const i=rr("canvas");return i.style.display="block",i}const Ro={};function ts(i){i in Ro||(Ro[i]=!0,console.warn(i))}function jh(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function Kh(i){const e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function Zh(i){const e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const st={enabled:!0,workingColorSpace:Hi,spaces:{},convert:function(i,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===ht&&(i.r=wn(i.r),i.g=wn(i.g),i.b=wn(i.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(i.applyMatrix3(this.spaces[e].toXYZ),i.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===ht&&(i.r=Ui(i.r),i.g=Ui(i.g),i.b=Ui(i.b))),i},fromWorkingColorSpace:function(i,e){return this.convert(i,this.workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Fn?ur:this.spaces[i].transfer},getLuminanceCoefficients:function(i,e=this.workingColorSpace){return i.fromArray(this.spaces[e].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,e,t){return i.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function wn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ui(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}const Po=[.64,.33,.3,.6,.15,.06],Co=[.2126,.7152,.0722],Lo=[.3127,.329],Do=new Ze().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Io=new Ze().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);st.define({[Hi]:{primaries:Po,whitePoint:Lo,transfer:ur,toXYZ:Do,fromXYZ:Io,luminanceCoefficients:Co,workingColorSpaceConfig:{unpackColorSpace:xt},outputColorSpaceConfig:{drawingBufferColorSpace:xt}},[xt]:{primaries:Po,whitePoint:Lo,transfer:ht,toXYZ:Do,fromXYZ:Io,luminanceCoefficients:Co,outputColorSpaceConfig:{drawingBufferColorSpace:xt}}});let di;class $h{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{di===void 0&&(di=rr("canvas")),di.width=e.width,di.height=e.height;const n=di.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=di}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=rr("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=wn(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(wn(t[n]/255)*255):t[n]=wn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Jh=0;class hc{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Jh++}),this.uuid=li(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(yr(s[a].image)):r.push(yr(s[a]))}else r=yr(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function yr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?$h.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Qh=0;class zt extends oi{constructor(e=zt.DEFAULT_IMAGE,t=zt.DEFAULT_MAPPING,n=ti,s=ti,r=dn,a=ni,o=rn,l=En,c=zt.DEFAULT_ANISOTROPY,h=Fn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Qh++}),this.uuid=li(),this.name="",this.source=new hc(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new fe(0,0),this.repeat=new fe(1,1),this.center=new fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ze,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Zl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Yt:e.x=e.x-Math.floor(e.x);break;case ti:e.x=e.x<0?0:1;break;case da:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Yt:e.y=e.y-Math.floor(e.y);break;case ti:e.y=e.y<0?0:1;break;case da:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}zt.DEFAULT_IMAGE=null;zt.DEFAULT_MAPPING=Zl;zt.DEFAULT_ANISOTROPY=1;class dt{constructor(e=0,t=0,n=0,s=1){dt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],m=l[9],_=l[2],g=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(m+g)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const M=(c+1)/2,x=(f+1)/2,N=(p+1)/2,C=(h+d)/4,P=(u+_)/4,L=(m+g)/4;return M>x&&M>N?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=C/n,r=P/n):x>N?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=C/s,r=L/s):N<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(N),n=P/r,s=L/r),this.set(n,s,r,t),this}let A=Math.sqrt((g-m)*(g-m)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(A)<.001&&(A=1),this.x=(g-m)/A,this.y=(u-_)/A,this.z=(d-h)/A,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class eu extends oi{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new dt(0,0,e,t),this.scissorTest=!1,this.viewport=new dt(0,0,e,t);const s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:dn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new zt(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new hc(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class si extends eu{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class uc extends zt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class tu extends zt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=ti,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Gn{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3];const d=r[a+0],f=r[a+1],m=r[a+2],_=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=d,e[t+1]=f,e[t+2]=m,e[t+3]=_;return}if(u!==_||l!==d||c!==f||h!==m){let g=1-o;const p=l*d+c*f+h*m+u*_,A=p>=0?1:-1,M=1-p*p;if(M>Number.EPSILON){const N=Math.sqrt(M),C=Math.atan2(N,p*A);g=Math.sin(g*C)/N,o=Math.sin(o*C)/N}const x=o*A;if(l=l*g+d*x,c=c*g+f*x,h=h*g+m*x,u=u*g+_*x,g===1-o){const N=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=N,c*=N,h*=N,u*=N}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],f=r[a+2],m=r[a+3];return e[t]=o*m+h*u+l*f-c*d,e[t+1]=l*m+h*d+c*u-o*f,e[t+2]=c*m+h*f+o*d-l*u,e[t+3]=h*m-o*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),f=l(s/2),m=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"YZX":this._x=d*h*u+c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u-d*f*m;break;case"XZY":this._x=d*h*u-c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u+d*f*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Rt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,r=this._z,a=this._w;let o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const f=1-t;return this._w=f*a+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-t)*h)/c,d=Math.sin(t*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class T{constructor(e=0,t=0,n=0){T.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Uo.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Uo.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),u=2*(r*n-a*t);return this.x=t+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return br.copy(this).projectOnVector(e),this.sub(br)}reflect(e){return this.sub(br.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Rt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const br=new T,Uo=new Gn;class xs{constructor(e=new T(1/0,1/0,1/0),t=new T(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(en.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(en.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=en.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,en):en.fromBufferAttribute(r,a),en.applyMatrix4(e.matrixWorld),this.expandByPoint(en);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ws.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ws.copy(n.boundingBox)),ws.applyMatrix4(e.matrixWorld),this.union(ws)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,en),en.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ji),Es.subVectors(this.max,ji),fi.subVectors(e.a,ji),pi.subVectors(e.b,ji),mi.subVectors(e.c,ji),Pn.subVectors(pi,fi),Cn.subVectors(mi,pi),Wn.subVectors(fi,mi);let t=[0,-Pn.z,Pn.y,0,-Cn.z,Cn.y,0,-Wn.z,Wn.y,Pn.z,0,-Pn.x,Cn.z,0,-Cn.x,Wn.z,0,-Wn.x,-Pn.y,Pn.x,0,-Cn.y,Cn.x,0,-Wn.y,Wn.x,0];return!Mr(t,fi,pi,mi,Es)||(t=[1,0,0,0,1,0,0,0,1],!Mr(t,fi,pi,mi,Es))?!1:(Ts.crossVectors(Pn,Cn),t=[Ts.x,Ts.y,Ts.z],Mr(t,fi,pi,mi,Es))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,en).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(en).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(gn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),gn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),gn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),gn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),gn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),gn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),gn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),gn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(gn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const gn=[new T,new T,new T,new T,new T,new T,new T,new T],en=new T,ws=new xs,fi=new T,pi=new T,mi=new T,Pn=new T,Cn=new T,Wn=new T,ji=new T,Es=new T,Ts=new T,Xn=new T;function Mr(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Xn.fromArray(i,r);const o=s.x*Math.abs(Xn.x)+s.y*Math.abs(Xn.y)+s.z*Math.abs(Xn.z),l=e.dot(Xn),c=t.dot(Xn),h=n.dot(Xn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const nu=new xs,Ki=new T,Sr=new T;class dr{constructor(e=new T,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):nu.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ki.subVectors(e,this.center);const t=Ki.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Ki,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Sr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ki.copy(e.center).add(Sr)),this.expandByPoint(Ki.copy(e.center).sub(Sr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const _n=new T,wr=new T,As=new T,Ln=new T,Er=new T,Rs=new T,Tr=new T;class fr{constructor(e=new T,t=new T(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,_n)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=_n.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(_n.copy(this.origin).addScaledVector(this.direction,t),_n.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){wr.copy(e).add(t).multiplyScalar(.5),As.copy(t).sub(e).normalize(),Ln.copy(this.origin).sub(wr);const r=e.distanceTo(t)*.5,a=-this.direction.dot(As),o=Ln.dot(this.direction),l=-Ln.dot(As),c=Ln.lengthSq(),h=Math.abs(1-a*a);let u,d,f,m;if(h>0)if(u=a*l-o,d=a*o-l,m=r*h,u>=0)if(d>=-m)if(d<=m){const _=1/h;u*=_,d*=_,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(wr).addScaledVector(As,d),f}intersectSphere(e,t){_n.subVectors(e.center,this.origin);const n=_n.dot(this.direction),s=_n.dot(_n)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,_n)!==null}intersectTriangle(e,t,n,s,r){Er.subVectors(t,e),Rs.subVectors(n,e),Tr.crossVectors(Er,Rs);let a=this.direction.dot(Tr),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Ln.subVectors(this.origin,e);const l=o*this.direction.dot(Rs.crossVectors(Ln,Rs));if(l<0)return null;const c=o*this.direction.dot(Er.cross(Ln));if(c<0||l+c>a)return null;const h=-o*Ln.dot(Tr);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ft{constructor(e,t,n,s,r,a,o,l,c,h,u,d,f,m,_,g){ft.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,u,d,f,m,_,g)}set(e,t,n,s,r,a,o,l,c,h,u,d,f,m,_,g){const p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=m,p[11]=_,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ft().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/gi.setFromMatrixColumn(e,0).length(),r=1/gi.setFromMatrixColumn(e,1).length(),a=1/gi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){const d=a*h,f=a*u,m=o*h,_=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+m*c,t[5]=d-_*c,t[9]=-o*l,t[2]=_-d*c,t[6]=m+f*c,t[10]=a*l}else if(e.order==="YXZ"){const d=l*h,f=l*u,m=c*h,_=c*u;t[0]=d+_*o,t[4]=m*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-m,t[6]=_+d*o,t[10]=a*l}else if(e.order==="ZXY"){const d=l*h,f=l*u,m=c*h,_=c*u;t[0]=d-_*o,t[4]=-a*u,t[8]=m+f*o,t[1]=f+m*o,t[5]=a*h,t[9]=_-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const d=a*h,f=a*u,m=o*h,_=o*u;t[0]=l*h,t[4]=m*c-f,t[8]=d*c+_,t[1]=l*u,t[5]=_*c+d,t[9]=f*c-m,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const d=a*l,f=a*c,m=o*l,_=o*c;t[0]=l*h,t[4]=_-d*u,t[8]=m*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+m,t[10]=d-_*u}else if(e.order==="XZY"){const d=a*l,f=a*c,m=o*l,_=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+_,t[5]=a*h,t[9]=f*u-m,t[2]=m*u-f,t[6]=o*h,t[10]=_*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(iu,e,su)}lookAt(e,t,n){const s=this.elements;return Wt.subVectors(e,t),Wt.lengthSq()===0&&(Wt.z=1),Wt.normalize(),Dn.crossVectors(n,Wt),Dn.lengthSq()===0&&(Math.abs(n.z)===1?Wt.x+=1e-4:Wt.z+=1e-4,Wt.normalize(),Dn.crossVectors(n,Wt)),Dn.normalize(),Ps.crossVectors(Wt,Dn),s[0]=Dn.x,s[4]=Ps.x,s[8]=Wt.x,s[1]=Dn.y,s[5]=Ps.y,s[9]=Wt.y,s[2]=Dn.z,s[6]=Ps.z,s[10]=Wt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],m=n[2],_=n[6],g=n[10],p=n[14],A=n[3],M=n[7],x=n[11],N=n[15],C=s[0],P=s[4],L=s[8],S=s[12],y=s[1],R=s[5],z=s[9],B=s[13],W=s[2],q=s[6],H=s[10],Q=s[14],G=s[3],ee=s[7],ce=s[11],ue=s[15];return r[0]=a*C+o*y+l*W+c*G,r[4]=a*P+o*R+l*q+c*ee,r[8]=a*L+o*z+l*H+c*ce,r[12]=a*S+o*B+l*Q+c*ue,r[1]=h*C+u*y+d*W+f*G,r[5]=h*P+u*R+d*q+f*ee,r[9]=h*L+u*z+d*H+f*ce,r[13]=h*S+u*B+d*Q+f*ue,r[2]=m*C+_*y+g*W+p*G,r[6]=m*P+_*R+g*q+p*ee,r[10]=m*L+_*z+g*H+p*ce,r[14]=m*S+_*B+g*Q+p*ue,r[3]=A*C+M*y+x*W+N*G,r[7]=A*P+M*R+x*q+N*ee,r[11]=A*L+M*z+x*H+N*ce,r[15]=A*S+M*B+x*Q+N*ue,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],m=e[3],_=e[7],g=e[11],p=e[15];return m*(+r*l*u-s*c*u-r*o*d+n*c*d+s*o*f-n*l*f)+_*(+t*l*f-t*c*d+r*a*d-s*a*f+s*c*h-r*l*h)+g*(+t*c*u-t*o*f-r*a*u+n*a*f+r*o*h-n*c*h)+p*(-s*o*h-t*l*u+t*o*d+s*a*u-n*a*d+n*l*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],m=e[12],_=e[13],g=e[14],p=e[15],A=u*g*c-_*d*c+_*l*f-o*g*f-u*l*p+o*d*p,M=m*d*c-h*g*c-m*l*f+a*g*f+h*l*p-a*d*p,x=h*_*c-m*u*c+m*o*f-a*_*f-h*o*p+a*u*p,N=m*u*l-h*_*l-m*o*d+a*_*d+h*o*g-a*u*g,C=t*A+n*M+s*x+r*N;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const P=1/C;return e[0]=A*P,e[1]=(_*d*r-u*g*r-_*s*f+n*g*f+u*s*p-n*d*p)*P,e[2]=(o*g*r-_*l*r+_*s*c-n*g*c-o*s*p+n*l*p)*P,e[3]=(u*l*r-o*d*r-u*s*c+n*d*c+o*s*f-n*l*f)*P,e[4]=M*P,e[5]=(h*g*r-m*d*r+m*s*f-t*g*f-h*s*p+t*d*p)*P,e[6]=(m*l*r-a*g*r-m*s*c+t*g*c+a*s*p-t*l*p)*P,e[7]=(a*d*r-h*l*r+h*s*c-t*d*c-a*s*f+t*l*f)*P,e[8]=x*P,e[9]=(m*u*r-h*_*r-m*n*f+t*_*f+h*n*p-t*u*p)*P,e[10]=(a*_*r-m*o*r+m*n*c-t*_*c-a*n*p+t*o*p)*P,e[11]=(h*o*r-a*u*r-h*n*c+t*u*c+a*n*f-t*o*f)*P,e[12]=N*P,e[13]=(h*_*s-m*u*s+m*n*d-t*_*d-h*n*g+t*u*g)*P,e[14]=(m*o*s-a*_*s-m*n*l+t*_*l+a*n*g-t*o*g)*P,e[15]=(a*u*s-h*o*s+h*n*l-t*u*l-a*n*d+t*o*d)*P,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,m=r*u,_=a*h,g=a*u,p=o*u,A=l*c,M=l*h,x=l*u,N=n.x,C=n.y,P=n.z;return s[0]=(1-(_+p))*N,s[1]=(f+x)*N,s[2]=(m-M)*N,s[3]=0,s[4]=(f-x)*C,s[5]=(1-(d+p))*C,s[6]=(g+A)*C,s[7]=0,s[8]=(m+M)*P,s[9]=(g-A)*P,s[10]=(1-(d+_))*P,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let r=gi.set(s[0],s[1],s[2]).length();const a=gi.set(s[4],s[5],s[6]).length(),o=gi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],tn.copy(this);const c=1/r,h=1/a,u=1/o;return tn.elements[0]*=c,tn.elements[1]*=c,tn.elements[2]*=c,tn.elements[4]*=h,tn.elements[5]*=h,tn.elements[6]*=h,tn.elements[8]*=u,tn.elements[9]*=u,tn.elements[10]*=u,t.setFromRotationMatrix(tn),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=Sn){const l=this.elements,c=2*r/(t-e),h=2*r/(n-s),u=(t+e)/(t-e),d=(n+s)/(n-s);let f,m;if(o===Sn)f=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(o===sr)f=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Sn){const l=this.elements,c=1/(t-e),h=1/(n-s),u=1/(a-r),d=(t+e)*c,f=(n+s)*h;let m,_;if(o===Sn)m=(a+r)*u,_=-2*u;else if(o===sr)m=r*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=_,l[14]=-m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const gi=new T,tn=new ft,iu=new T(0,0,0),su=new T(1,1,1),Dn=new T,Ps=new T,Wt=new T,No=new ft,ko=new Gn;class fn{constructor(e=0,t=0,n=0,s=fn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Rt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Rt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Rt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Rt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Rt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Rt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return No.makeRotationFromQuaternion(e),this.setFromRotationMatrix(No,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ko.setFromEuler(this),this.setFromQuaternion(ko,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}fn.DEFAULT_ORDER="XYZ";class no{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let ru=0;const Fo=new T,_i=new Gn,vn=new ft,Cs=new T,Zi=new T,au=new T,ou=new Gn,Oo=new T(1,0,0),Bo=new T(0,1,0),zo=new T(0,0,1),Go={type:"added"},lu={type:"removed"},vi={type:"childadded",child:null},Ar={type:"childremoved",child:null};class wt extends oi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ru++}),this.uuid=li(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=wt.DEFAULT_UP.clone();const e=new T,t=new fn,n=new Gn,s=new T(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ft},normalMatrix:{value:new Ze}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=wt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=wt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new no,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return _i.setFromAxisAngle(e,t),this.quaternion.multiply(_i),this}rotateOnWorldAxis(e,t){return _i.setFromAxisAngle(e,t),this.quaternion.premultiply(_i),this}rotateX(e){return this.rotateOnAxis(Oo,e)}rotateY(e){return this.rotateOnAxis(Bo,e)}rotateZ(e){return this.rotateOnAxis(zo,e)}translateOnAxis(e,t){return Fo.copy(e).applyQuaternion(this.quaternion),this.position.add(Fo.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Oo,e)}translateY(e){return this.translateOnAxis(Bo,e)}translateZ(e){return this.translateOnAxis(zo,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(vn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Cs.copy(e):Cs.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Zi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?vn.lookAt(Zi,Cs,this.up):vn.lookAt(Cs,Zi,this.up),this.quaternion.setFromRotationMatrix(vn),s&&(vn.extractRotation(s.matrixWorld),_i.setFromRotationMatrix(vn),this.quaternion.premultiply(_i.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Go),vi.child=e,this.dispatchEvent(vi),vi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(lu),Ar.child=e,this.dispatchEvent(Ar),Ar.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),vn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),vn.multiply(e.parent.matrixWorld)),e.applyMatrix4(vn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Go),vi.child=e,this.dispatchEvent(vi),vi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Zi,e,au),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Zi,ou,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),m=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=s,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}wt.DEFAULT_UP=new T(0,1,0);wt.DEFAULT_MATRIX_AUTO_UPDATE=!0;wt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const nn=new T,xn=new T,Rr=new T,yn=new T,xi=new T,yi=new T,Ho=new T,Pr=new T,Cr=new T,Lr=new T,Dr=new dt,Ir=new dt,Ur=new dt;class sn{constructor(e=new T,t=new T,n=new T){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),nn.subVectors(e,t),s.cross(nn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){nn.subVectors(s,t),xn.subVectors(n,t),Rr.subVectors(e,t);const a=nn.dot(nn),o=nn.dot(xn),l=nn.dot(Rr),c=xn.dot(xn),h=xn.dot(Rr),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,m=(a*h-o*l)*d;return r.set(1-f-m,m,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,yn)===null?!1:yn.x>=0&&yn.y>=0&&yn.x+yn.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,yn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,yn.x),l.addScaledVector(a,yn.y),l.addScaledVector(o,yn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return Dr.setScalar(0),Ir.setScalar(0),Ur.setScalar(0),Dr.fromBufferAttribute(e,t),Ir.fromBufferAttribute(e,n),Ur.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Dr,r.x),a.addScaledVector(Ir,r.y),a.addScaledVector(Ur,r.z),a}static isFrontFacing(e,t,n,s){return nn.subVectors(n,t),xn.subVectors(e,t),nn.cross(xn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return nn.subVectors(this.c,this.b),xn.subVectors(this.a,this.b),nn.cross(xn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return sn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return sn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return sn.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return sn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return sn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;xi.subVectors(s,n),yi.subVectors(r,n),Pr.subVectors(e,n);const l=xi.dot(Pr),c=yi.dot(Pr);if(l<=0&&c<=0)return t.copy(n);Cr.subVectors(e,s);const h=xi.dot(Cr),u=yi.dot(Cr);if(h>=0&&u<=h)return t.copy(s);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(n).addScaledVector(xi,a);Lr.subVectors(e,r);const f=xi.dot(Lr),m=yi.dot(Lr);if(m>=0&&f<=m)return t.copy(r);const _=f*c-l*m;if(_<=0&&c>=0&&m<=0)return o=c/(c-m),t.copy(n).addScaledVector(yi,o);const g=h*m-f*u;if(g<=0&&u-h>=0&&f-m>=0)return Ho.subVectors(r,s),o=(u-h)/(u-h+(f-m)),t.copy(s).addScaledVector(Ho,o);const p=1/(g+_+d);return a=_*p,o=d*p,t.copy(n).addScaledVector(xi,a).addScaledVector(yi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const dc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},In={h:0,s:0,l:0},Ls={h:0,s:0,l:0};function Nr(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class it{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=xt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,st.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=st.workingColorSpace){return this.r=e,this.g=t,this.b=n,st.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=st.workingColorSpace){if(e=to(e,1),t=Rt(t,0,1),n=Rt(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Nr(a,r,e+1/3),this.g=Nr(a,r,e),this.b=Nr(a,r,e-1/3)}return st.toWorkingColorSpace(this,s),this}setStyle(e,t=xt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=xt){const n=dc[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=wn(e.r),this.g=wn(e.g),this.b=wn(e.b),this}copyLinearToSRGB(e){return this.r=Ui(e.r),this.g=Ui(e.g),this.b=Ui(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=xt){return st.fromWorkingColorSpace(Ut.copy(this),e),Math.round(Rt(Ut.r*255,0,255))*65536+Math.round(Rt(Ut.g*255,0,255))*256+Math.round(Rt(Ut.b*255,0,255))}getHexString(e=xt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=st.workingColorSpace){st.fromWorkingColorSpace(Ut.copy(this),t);const n=Ut.r,s=Ut.g,r=Ut.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=st.workingColorSpace){return st.fromWorkingColorSpace(Ut.copy(this),t),e.r=Ut.r,e.g=Ut.g,e.b=Ut.b,e}getStyle(e=xt){st.fromWorkingColorSpace(Ut.copy(this),e);const t=Ut.r,n=Ut.g,s=Ut.b;return e!==xt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(In),this.setHSL(In.h+e,In.s+t,In.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(In),e.getHSL(Ls);const n=ss(In.h,Ls.h,t),s=ss(In.s,Ls.s,t),r=ss(In.l,Ls.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ut=new it;it.NAMES=dc;let cu=0;class Vi extends oi{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:cu++}),this.uuid=li(),this.name="",this.blending=Di,this.side=zn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ta,this.blendDst=na,this.blendEquation=Jn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new it(0,0,0),this.blendAlpha=0,this.depthFunc=ki,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=wo,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ui,this.stencilZFail=ui,this.stencilZPass=ui,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Di&&(n.blending=this.blending),this.side!==zn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ta&&(n.blendSrc=this.blendSrc),this.blendDst!==na&&(n.blendDst=this.blendDst),this.blendEquation!==Jn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ki&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==wo&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ui&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ui&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ui&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class fs extends Vi{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new it(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fn,this.combine=jl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const bt=new T,Ds=new fe;class Jt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Eo,this.updateRanges=[],this.gpuType=Mn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ds.fromBufferAttribute(this,t),Ds.applyMatrix3(e),this.setXY(t,Ds.x,Ds.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.applyMatrix3(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.applyMatrix4(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.applyNormalMatrix(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.transformDirection(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Ai(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=kt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ai(t,this.array)),t}setX(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ai(t,this.array)),t}setY(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ai(t,this.array)),t}setZ(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ai(t,this.array)),t}setW(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=kt(t,this.array),n=kt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=kt(t,this.array),n=kt(n,this.array),s=kt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=kt(t,this.array),n=kt(n,this.array),s=kt(s,this.array),r=kt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Eo&&(e.usage=this.usage),e}}class fc extends Jt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class pc extends Jt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class at extends Jt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let hu=0;const $t=new ft,kr=new wt,bi=new T,Xt=new xs,$i=new xs,At=new T;class Dt extends oi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:hu++}),this.uuid=li(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(cc(e)?pc:fc)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ze().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return $t.makeRotationFromQuaternion(e),this.applyMatrix4($t),this}rotateX(e){return $t.makeRotationX(e),this.applyMatrix4($t),this}rotateY(e){return $t.makeRotationY(e),this.applyMatrix4($t),this}rotateZ(e){return $t.makeRotationZ(e),this.applyMatrix4($t),this}translate(e,t,n){return $t.makeTranslation(e,t,n),this.applyMatrix4($t),this}scale(e,t,n){return $t.makeScale(e,t,n),this.applyMatrix4($t),this}lookAt(e){return kr.lookAt(e),kr.updateMatrix(),this.applyMatrix4(kr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(bi).negate(),this.translate(bi.x,bi.y,bi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new at(n,3))}else{for(let n=0,s=t.count;n<s;n++){const r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new xs);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new T(-1/0,-1/0,-1/0),new T(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];Xt.setFromBufferAttribute(r),this.morphTargetsRelative?(At.addVectors(this.boundingBox.min,Xt.min),this.boundingBox.expandByPoint(At),At.addVectors(this.boundingBox.max,Xt.max),this.boundingBox.expandByPoint(At)):(this.boundingBox.expandByPoint(Xt.min),this.boundingBox.expandByPoint(Xt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new dr);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new T,1/0);return}if(e){const n=this.boundingSphere.center;if(Xt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];$i.setFromBufferAttribute(o),this.morphTargetsRelative?(At.addVectors(Xt.min,$i.min),Xt.expandByPoint(At),At.addVectors(Xt.max,$i.max),Xt.expandByPoint(At)):(Xt.expandByPoint($i.min),Xt.expandByPoint($i.max))}Xt.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)At.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(At));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)At.fromBufferAttribute(o,c),l&&(bi.fromBufferAttribute(e,c),At.add(bi)),s=Math.max(s,n.distanceToSquared(At))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Jt(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let L=0;L<n.count;L++)o[L]=new T,l[L]=new T;const c=new T,h=new T,u=new T,d=new fe,f=new fe,m=new fe,_=new T,g=new T;function p(L,S,y){c.fromBufferAttribute(n,L),h.fromBufferAttribute(n,S),u.fromBufferAttribute(n,y),d.fromBufferAttribute(r,L),f.fromBufferAttribute(r,S),m.fromBufferAttribute(r,y),h.sub(c),u.sub(c),f.sub(d),m.sub(d);const R=1/(f.x*m.y-m.x*f.y);isFinite(R)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-f.y).multiplyScalar(R),g.copy(u).multiplyScalar(f.x).addScaledVector(h,-m.x).multiplyScalar(R),o[L].add(_),o[S].add(_),o[y].add(_),l[L].add(g),l[S].add(g),l[y].add(g))}let A=this.groups;A.length===0&&(A=[{start:0,count:e.count}]);for(let L=0,S=A.length;L<S;++L){const y=A[L],R=y.start,z=y.count;for(let B=R,W=R+z;B<W;B+=3)p(e.getX(B+0),e.getX(B+1),e.getX(B+2))}const M=new T,x=new T,N=new T,C=new T;function P(L){N.fromBufferAttribute(s,L),C.copy(N);const S=o[L];M.copy(S),M.sub(N.multiplyScalar(N.dot(S))).normalize(),x.crossVectors(C,S);const R=x.dot(l[L])<0?-1:1;a.setXYZW(L,M.x,M.y,M.z,R)}for(let L=0,S=A.length;L<S;++L){const y=A[L],R=y.start,z=y.count;for(let B=R,W=R+z;B<W;B+=3)P(e.getX(B+0)),P(e.getX(B+1)),P(e.getX(B+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Jt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const s=new T,r=new T,a=new T,o=new T,l=new T,c=new T,h=new T,u=new T;if(e)for(let d=0,f=e.count;d<f;d+=3){const m=e.getX(d+0),_=e.getX(d+1),g=e.getX(d+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,_),a.fromBufferAttribute(t,g),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)At.fromBufferAttribute(e,t),At.normalize(),e.setXYZ(t,At.x,At.y,At.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,m=0;for(let _=0,g=l.length;_<g;_++){o.isInterleavedBufferAttribute?f=l[_]*o.data.stride+o.offset:f=l[_]*h;for(let p=0;p<h;p++)d[m++]=c[f++]}return new Jt(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Dt,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const s=e.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(t))}const r=e.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Vo=new ft,qn=new fr,Is=new dr,Wo=new T,Us=new T,Ns=new T,ks=new T,Fr=new T,Fs=new T,Xo=new T,Os=new T;class D extends wt{constructor(e=new Dt,t=new fs){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(r&&o){Fs.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(Fr.fromBufferAttribute(u,e),a?Fs.addScaledVector(Fr,h):Fs.addScaledVector(Fr.sub(t),h))}t.add(Fs)}return t}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Is.copy(n.boundingSphere),Is.applyMatrix4(r),qn.copy(e.ray).recast(e.near),!(Is.containsPoint(qn.origin)===!1&&(qn.intersectSphere(Is,Wo)===null||qn.origin.distanceToSquared(Wo)>(e.far-e.near)**2))&&(Vo.copy(r).invert(),qn.copy(e.ray).applyMatrix4(Vo),!(n.boundingBox!==null&&qn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,qn)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){const g=d[m],p=a[g.materialIndex],A=Math.max(g.start,f.start),M=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let x=A,N=M;x<N;x+=3){const C=o.getX(x),P=o.getX(x+1),L=o.getX(x+2);s=Bs(this,p,e,n,c,h,u,C,P,L),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const m=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let g=m,p=_;g<p;g+=3){const A=o.getX(g),M=o.getX(g+1),x=o.getX(g+2);s=Bs(this,a,e,n,c,h,u,A,M,x),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){const g=d[m],p=a[g.materialIndex],A=Math.max(g.start,f.start),M=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let x=A,N=M;x<N;x+=3){const C=x,P=x+1,L=x+2;s=Bs(this,p,e,n,c,h,u,C,P,L),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const m=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let g=m,p=_;g<p;g+=3){const A=g,M=g+1,x=g+2;s=Bs(this,a,e,n,c,h,u,A,M,x),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}}function uu(i,e,t,n,s,r,a,o){let l;if(e.side===Bt?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===zn,o),l===null)return null;Os.copy(o),Os.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(Os);return c<t.near||c>t.far?null:{distance:c,point:Os.clone(),object:i}}function Bs(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,Us),i.getVertexPosition(l,Ns),i.getVertexPosition(c,ks);const h=uu(i,e,t,n,Us,Ns,ks,Xo);if(h){const u=new T;sn.getBarycoord(Xo,Us,Ns,ks,u),s&&(h.uv=sn.getInterpolatedAttribute(s,o,l,c,u,new fe)),r&&(h.uv1=sn.getInterpolatedAttribute(r,o,l,c,u,new fe)),a&&(h.normal=sn.getInterpolatedAttribute(a,o,l,c,u,new T),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new T,materialIndex:0};sn.getNormal(Us,Ns,ks,d.normal),h.face=d,h.barycoord=u}return h}class Re extends Dt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,f=0;m("z","y","x",-1,-1,n,t,e,a,r,0),m("z","y","x",1,-1,n,t,-e,a,r,1),m("x","z","y",1,1,e,n,t,s,a,2),m("x","z","y",1,-1,e,n,-t,s,a,3),m("x","y","z",1,-1,e,t,n,s,r,4),m("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new at(c,3)),this.setAttribute("normal",new at(h,3)),this.setAttribute("uv",new at(u,2));function m(_,g,p,A,M,x,N,C,P,L,S){const y=x/P,R=N/L,z=x/2,B=N/2,W=C/2,q=P+1,H=L+1;let Q=0,G=0;const ee=new T;for(let ce=0;ce<H;ce++){const ue=ce*R-B;for(let Ne=0;Ne<q;Ne++){const qe=Ne*y-z;ee[_]=qe*A,ee[g]=ue*M,ee[p]=W,c.push(ee.x,ee.y,ee.z),ee[_]=0,ee[g]=0,ee[p]=C>0?1:-1,h.push(ee.x,ee.y,ee.z),u.push(Ne/P),u.push(1-ce/L),Q+=1}}for(let ce=0;ce<L;ce++)for(let ue=0;ue<P;ue++){const Ne=d+ue+q*ce,qe=d+ue+q*(ce+1),Y=d+(ue+1)+q*(ce+1),le=d+(ue+1)+q*ce;l.push(Ne,qe,le),l.push(qe,Y,le),G+=6}o.addGroup(f,G,S),f+=G,d+=Q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Re(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Gi(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Ft(i){const e={};for(let t=0;t<i.length;t++){const n=Gi(i[t]);for(const s in n)e[s]=n[s]}return e}function du(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function mc(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:st.workingColorSpace}const fu={clone:Gi,merge:Ft};var pu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,mu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Hn extends Vi{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=pu,this.fragmentShader=mu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Gi(e.uniforms),this.uniformsGroups=du(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class gc extends wt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ft,this.projectionMatrix=new ft,this.projectionMatrixInverse=new ft,this.coordinateSystem=Sn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Un=new T,qo=new fe,Yo=new fe;class qt extends gc{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=ds*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(is*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ds*2*Math.atan(Math.tan(is*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Un.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Un.x,Un.y).multiplyScalar(-e/Un.z),Un.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Un.x,Un.y).multiplyScalar(-e/Un.z)}getViewSize(e,t){return this.getViewBounds(e,qo,Yo),t.subVectors(Yo,qo)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(is*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Mi=-90,Si=1;class gu extends wt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new qt(Mi,Si,e,t);s.layers=this.layers,this.add(s);const r=new qt(Mi,Si,e,t);r.layers=this.layers,this.add(r);const a=new qt(Mi,Si,e,t);a.layers=this.layers,this.add(a);const o=new qt(Mi,Si,e,t);o.layers=this.layers,this.add(o);const l=new qt(Mi,Si,e,t);l.layers=this.layers,this.add(l);const c=new qt(Mi,Si,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===Sn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===sr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class _c extends zt{constructor(e,t,n,s,r,a,o,l,c,h){e=e!==void 0?e:[],t=t!==void 0?t:Fi,super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class _u extends si{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new _c(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:dn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Re(5,5,5),r=new Hn({name:"CubemapFromEquirect",uniforms:Gi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Bt,blending:On});r.uniforms.tEquirect.value=t;const a=new D(s,r),o=t.minFilter;return t.minFilter===ni&&(t.minFilter=dn),new gu(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,s){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}const Or=new T,vu=new T,xu=new Ze;class kn{constructor(e=new T(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=Or.subVectors(n,t).cross(vu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(Or),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||xu.getNormalMatrix(e),s=this.coplanarPoint(Or).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Yn=new dr,zs=new T;class io{constructor(e=new kn,t=new kn,n=new kn,s=new kn,r=new kn,a=new kn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Sn){const n=this.planes,s=e.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],f=s[8],m=s[9],_=s[10],g=s[11],p=s[12],A=s[13],M=s[14],x=s[15];if(n[0].setComponents(l-r,d-c,g-f,x-p).normalize(),n[1].setComponents(l+r,d+c,g+f,x+p).normalize(),n[2].setComponents(l+a,d+h,g+m,x+A).normalize(),n[3].setComponents(l-a,d-h,g-m,x-A).normalize(),n[4].setComponents(l-o,d-u,g-_,x-M).normalize(),t===Sn)n[5].setComponents(l+o,d+u,g+_,x+M).normalize();else if(t===sr)n[5].setComponents(o,u,_,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Yn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Yn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Yn)}intersectsSprite(e){return Yn.center.set(0,0,0),Yn.radius=.7071067811865476,Yn.applyMatrix4(e.matrixWorld),this.intersectsSphere(Yn)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(zs.x=s.normal.x>0?e.max.x:e.min.x,zs.y=s.normal.y>0?e.max.y:e.min.y,zs.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(zs)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function vc(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function yu(i){const e=new WeakMap;function t(o,l){const c=o.array,h=o.usage,u=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(i.bindBuffer(c,o),u.length===0)i.bufferSubData(c,0,h);else{u.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<u.length;f++){const m=u[d],_=u[f];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++d,u[d]=_)}u.length=d+1;for(let f=0,m=u.length;f<m;f++){const _=u[f];i.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}class Tn extends Dt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=e/o,d=t/l,f=[],m=[],_=[],g=[];for(let p=0;p<h;p++){const A=p*d-a;for(let M=0;M<c;M++){const x=M*u-r;m.push(x,-A,0),_.push(0,0,1),g.push(M/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let A=0;A<o;A++){const M=A+c*p,x=A+c*(p+1),N=A+1+c*(p+1),C=A+1+c*p;f.push(M,x,C),f.push(x,N,C)}this.setIndex(f),this.setAttribute("position",new at(m,3)),this.setAttribute("normal",new at(_,3)),this.setAttribute("uv",new at(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Tn(e.width,e.height,e.widthSegments,e.heightSegments)}}var bu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Mu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Su=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,wu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Eu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Tu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Au=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ru=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Pu=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Cu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Lu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Du=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Iu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Uu=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Nu=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ku=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Fu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ou=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Bu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,zu=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Gu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Hu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Vu=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Wu=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Xu=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,qu=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Yu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ju=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ku=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Zu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$u="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ju=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Qu=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,ed=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,td=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,nd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,id=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,sd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,rd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ad=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,od=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ld=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,cd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,hd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ud=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,dd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,fd=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,pd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,md=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,gd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,_d=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,vd=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,xd=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,yd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,bd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Md=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Sd=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,wd=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ed=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Td=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ad=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Rd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Pd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Cd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ld=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Dd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Id=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ud=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Nd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,kd=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Fd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Od=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Bd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,zd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Hd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Vd=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Wd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Xd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,qd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Yd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,jd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Kd=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Zd=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,$d=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Jd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Qd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ef=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,tf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,nf=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,sf=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,rf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,af=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,of=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,lf=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,cf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,hf=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,uf=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,df=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ff=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,pf=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,mf=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,gf=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,_f=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,vf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,xf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,yf=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const bf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Mf=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,wf=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ef=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Af=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Rf=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Pf=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Cf=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Lf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Df=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,If=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Uf=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Nf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,kf=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ff=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Of=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Bf=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,zf=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gf=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Hf=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Vf=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wf=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xf=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,qf=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Yf=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jf=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kf=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Zf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,$f=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Jf=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Qf=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ep=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Qe={alphahash_fragment:bu,alphahash_pars_fragment:Mu,alphamap_fragment:Su,alphamap_pars_fragment:wu,alphatest_fragment:Eu,alphatest_pars_fragment:Tu,aomap_fragment:Au,aomap_pars_fragment:Ru,batching_pars_vertex:Pu,batching_vertex:Cu,begin_vertex:Lu,beginnormal_vertex:Du,bsdfs:Iu,iridescence_fragment:Uu,bumpmap_pars_fragment:Nu,clipping_planes_fragment:ku,clipping_planes_pars_fragment:Fu,clipping_planes_pars_vertex:Ou,clipping_planes_vertex:Bu,color_fragment:zu,color_pars_fragment:Gu,color_pars_vertex:Hu,color_vertex:Vu,common:Wu,cube_uv_reflection_fragment:Xu,defaultnormal_vertex:qu,displacementmap_pars_vertex:Yu,displacementmap_vertex:ju,emissivemap_fragment:Ku,emissivemap_pars_fragment:Zu,colorspace_fragment:$u,colorspace_pars_fragment:Ju,envmap_fragment:Qu,envmap_common_pars_fragment:ed,envmap_pars_fragment:td,envmap_pars_vertex:nd,envmap_physical_pars_fragment:fd,envmap_vertex:id,fog_vertex:sd,fog_pars_vertex:rd,fog_fragment:ad,fog_pars_fragment:od,gradientmap_pars_fragment:ld,lightmap_pars_fragment:cd,lights_lambert_fragment:hd,lights_lambert_pars_fragment:ud,lights_pars_begin:dd,lights_toon_fragment:pd,lights_toon_pars_fragment:md,lights_phong_fragment:gd,lights_phong_pars_fragment:_d,lights_physical_fragment:vd,lights_physical_pars_fragment:xd,lights_fragment_begin:yd,lights_fragment_maps:bd,lights_fragment_end:Md,logdepthbuf_fragment:Sd,logdepthbuf_pars_fragment:wd,logdepthbuf_pars_vertex:Ed,logdepthbuf_vertex:Td,map_fragment:Ad,map_pars_fragment:Rd,map_particle_fragment:Pd,map_particle_pars_fragment:Cd,metalnessmap_fragment:Ld,metalnessmap_pars_fragment:Dd,morphinstance_vertex:Id,morphcolor_vertex:Ud,morphnormal_vertex:Nd,morphtarget_pars_vertex:kd,morphtarget_vertex:Fd,normal_fragment_begin:Od,normal_fragment_maps:Bd,normal_pars_fragment:zd,normal_pars_vertex:Gd,normal_vertex:Hd,normalmap_pars_fragment:Vd,clearcoat_normal_fragment_begin:Wd,clearcoat_normal_fragment_maps:Xd,clearcoat_pars_fragment:qd,iridescence_pars_fragment:Yd,opaque_fragment:jd,packing:Kd,premultiplied_alpha_fragment:Zd,project_vertex:$d,dithering_fragment:Jd,dithering_pars_fragment:Qd,roughnessmap_fragment:ef,roughnessmap_pars_fragment:tf,shadowmap_pars_fragment:nf,shadowmap_pars_vertex:sf,shadowmap_vertex:rf,shadowmask_pars_fragment:af,skinbase_vertex:of,skinning_pars_vertex:lf,skinning_vertex:cf,skinnormal_vertex:hf,specularmap_fragment:uf,specularmap_pars_fragment:df,tonemapping_fragment:ff,tonemapping_pars_fragment:pf,transmission_fragment:mf,transmission_pars_fragment:gf,uv_pars_fragment:_f,uv_pars_vertex:vf,uv_vertex:xf,worldpos_vertex:yf,background_vert:bf,background_frag:Mf,backgroundCube_vert:Sf,backgroundCube_frag:wf,cube_vert:Ef,cube_frag:Tf,depth_vert:Af,depth_frag:Rf,distanceRGBA_vert:Pf,distanceRGBA_frag:Cf,equirect_vert:Lf,equirect_frag:Df,linedashed_vert:If,linedashed_frag:Uf,meshbasic_vert:Nf,meshbasic_frag:kf,meshlambert_vert:Ff,meshlambert_frag:Of,meshmatcap_vert:Bf,meshmatcap_frag:zf,meshnormal_vert:Gf,meshnormal_frag:Hf,meshphong_vert:Vf,meshphong_frag:Wf,meshphysical_vert:Xf,meshphysical_frag:qf,meshtoon_vert:Yf,meshtoon_frag:jf,points_vert:Kf,points_frag:Zf,shadow_vert:$f,shadow_frag:Jf,sprite_vert:Qf,sprite_frag:ep},Te={common:{diffuse:{value:new it(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ze}},envmap:{envMap:{value:null},envMapRotation:{value:new Ze},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ze},normalScale:{value:new fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new it(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new it(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0},uvTransform:{value:new Ze}},sprite:{diffuse:{value:new it(16777215)},opacity:{value:1},center:{value:new fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}}},un={basic:{uniforms:Ft([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.fog]),vertexShader:Qe.meshbasic_vert,fragmentShader:Qe.meshbasic_frag},lambert:{uniforms:Ft([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,Te.lights,{emissive:{value:new it(0)}}]),vertexShader:Qe.meshlambert_vert,fragmentShader:Qe.meshlambert_frag},phong:{uniforms:Ft([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,Te.lights,{emissive:{value:new it(0)},specular:{value:new it(1118481)},shininess:{value:30}}]),vertexShader:Qe.meshphong_vert,fragmentShader:Qe.meshphong_frag},standard:{uniforms:Ft([Te.common,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.roughnessmap,Te.metalnessmap,Te.fog,Te.lights,{emissive:{value:new it(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag},toon:{uniforms:Ft([Te.common,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.gradientmap,Te.fog,Te.lights,{emissive:{value:new it(0)}}]),vertexShader:Qe.meshtoon_vert,fragmentShader:Qe.meshtoon_frag},matcap:{uniforms:Ft([Te.common,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,{matcap:{value:null}}]),vertexShader:Qe.meshmatcap_vert,fragmentShader:Qe.meshmatcap_frag},points:{uniforms:Ft([Te.points,Te.fog]),vertexShader:Qe.points_vert,fragmentShader:Qe.points_frag},dashed:{uniforms:Ft([Te.common,Te.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qe.linedashed_vert,fragmentShader:Qe.linedashed_frag},depth:{uniforms:Ft([Te.common,Te.displacementmap]),vertexShader:Qe.depth_vert,fragmentShader:Qe.depth_frag},normal:{uniforms:Ft([Te.common,Te.bumpmap,Te.normalmap,Te.displacementmap,{opacity:{value:1}}]),vertexShader:Qe.meshnormal_vert,fragmentShader:Qe.meshnormal_frag},sprite:{uniforms:Ft([Te.sprite,Te.fog]),vertexShader:Qe.sprite_vert,fragmentShader:Qe.sprite_frag},background:{uniforms:{uvTransform:{value:new Ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qe.background_vert,fragmentShader:Qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ze}},vertexShader:Qe.backgroundCube_vert,fragmentShader:Qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qe.cube_vert,fragmentShader:Qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qe.equirect_vert,fragmentShader:Qe.equirect_frag},distanceRGBA:{uniforms:Ft([Te.common,Te.displacementmap,{referencePosition:{value:new T},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qe.distanceRGBA_vert,fragmentShader:Qe.distanceRGBA_frag},shadow:{uniforms:Ft([Te.lights,Te.fog,{color:{value:new it(0)},opacity:{value:1}}]),vertexShader:Qe.shadow_vert,fragmentShader:Qe.shadow_frag}};un.physical={uniforms:Ft([un.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ze},clearcoatNormalScale:{value:new fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ze},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ze},sheen:{value:0},sheenColor:{value:new it(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ze},transmissionSamplerSize:{value:new fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ze},attenuationDistance:{value:0},attenuationColor:{value:new it(0)},specularColor:{value:new it(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ze},anisotropyVector:{value:new fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ze}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag};const Gs={r:0,b:0,g:0},jn=new fn,tp=new ft;function np(i,e,t,n,s,r,a){const o=new it(0);let l=r===!0?0:1,c,h,u=null,d=0,f=null;function m(A){let M=A.isScene===!0?A.background:null;return M&&M.isTexture&&(M=(A.backgroundBlurriness>0?t:e).get(M)),M}function _(A){let M=!1;const x=m(A);x===null?p(o,l):x&&x.isColor&&(p(x,1),M=!0);const N=i.xr.getEnvironmentBlendMode();N==="additive"?n.buffers.color.setClear(0,0,0,1,a):N==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(A,M){const x=m(M);x&&(x.isCubeTexture||x.mapping===hr)?(h===void 0&&(h=new D(new Re(1,1,1),new Hn({name:"BackgroundCubeMaterial",uniforms:Gi(un.backgroundCube.uniforms),vertexShader:un.backgroundCube.vertexShader,fragmentShader:un.backgroundCube.fragmentShader,side:Bt,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(N,C,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),jn.copy(M.backgroundRotation),jn.x*=-1,jn.y*=-1,jn.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(jn.y*=-1,jn.z*=-1),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(tp.makeRotationFromEuler(jn)),h.material.toneMapped=st.getTransfer(x.colorSpace)!==ht,(u!==x||d!==x.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=x,d=x.version,f=i.toneMapping),h.layers.enableAll(),A.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new D(new Tn(2,2),new Hn({name:"BackgroundMaterial",uniforms:Gi(un.background.uniforms),vertexShader:un.background.vertexShader,fragmentShader:un.background.fragmentShader,side:zn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=st.getTransfer(x.colorSpace)!==ht,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||d!==x.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=x,d=x.version,f=i.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null))}function p(A,M){A.getRGB(Gs,mc(i)),n.buffers.color.setClear(Gs.r,Gs.g,Gs.b,M,a)}return{getClearColor:function(){return o},setClearColor:function(A,M=1){o.set(A),l=M,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(A){l=A,p(o,l)},render:_,addToRenderList:g}}function ip(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,a=!1;function o(y,R,z,B,W){let q=!1;const H=u(B,z,R);r!==H&&(r=H,c(r.object)),q=f(y,B,z,W),q&&m(y,B,z,W),W!==null&&e.update(W,i.ELEMENT_ARRAY_BUFFER),(q||a)&&(a=!1,x(y,R,z,B),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function l(){return i.createVertexArray()}function c(y){return i.bindVertexArray(y)}function h(y){return i.deleteVertexArray(y)}function u(y,R,z){const B=z.wireframe===!0;let W=n[y.id];W===void 0&&(W={},n[y.id]=W);let q=W[R.id];q===void 0&&(q={},W[R.id]=q);let H=q[B];return H===void 0&&(H=d(l()),q[B]=H),H}function d(y){const R=[],z=[],B=[];for(let W=0;W<t;W++)R[W]=0,z[W]=0,B[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:z,attributeDivisors:B,object:y,attributes:{},index:null}}function f(y,R,z,B){const W=r.attributes,q=R.attributes;let H=0;const Q=z.getAttributes();for(const G in Q)if(Q[G].location>=0){const ce=W[G];let ue=q[G];if(ue===void 0&&(G==="instanceMatrix"&&y.instanceMatrix&&(ue=y.instanceMatrix),G==="instanceColor"&&y.instanceColor&&(ue=y.instanceColor)),ce===void 0||ce.attribute!==ue||ue&&ce.data!==ue.data)return!0;H++}return r.attributesNum!==H||r.index!==B}function m(y,R,z,B){const W={},q=R.attributes;let H=0;const Q=z.getAttributes();for(const G in Q)if(Q[G].location>=0){let ce=q[G];ce===void 0&&(G==="instanceMatrix"&&y.instanceMatrix&&(ce=y.instanceMatrix),G==="instanceColor"&&y.instanceColor&&(ce=y.instanceColor));const ue={};ue.attribute=ce,ce&&ce.data&&(ue.data=ce.data),W[G]=ue,H++}r.attributes=W,r.attributesNum=H,r.index=B}function _(){const y=r.newAttributes;for(let R=0,z=y.length;R<z;R++)y[R]=0}function g(y){p(y,0)}function p(y,R){const z=r.newAttributes,B=r.enabledAttributes,W=r.attributeDivisors;z[y]=1,B[y]===0&&(i.enableVertexAttribArray(y),B[y]=1),W[y]!==R&&(i.vertexAttribDivisor(y,R),W[y]=R)}function A(){const y=r.newAttributes,R=r.enabledAttributes;for(let z=0,B=R.length;z<B;z++)R[z]!==y[z]&&(i.disableVertexAttribArray(z),R[z]=0)}function M(y,R,z,B,W,q,H){H===!0?i.vertexAttribIPointer(y,R,z,W,q):i.vertexAttribPointer(y,R,z,B,W,q)}function x(y,R,z,B){_();const W=B.attributes,q=z.getAttributes(),H=R.defaultAttributeValues;for(const Q in q){const G=q[Q];if(G.location>=0){let ee=W[Q];if(ee===void 0&&(Q==="instanceMatrix"&&y.instanceMatrix&&(ee=y.instanceMatrix),Q==="instanceColor"&&y.instanceColor&&(ee=y.instanceColor)),ee!==void 0){const ce=ee.normalized,ue=ee.itemSize,Ne=e.get(ee);if(Ne===void 0)continue;const qe=Ne.buffer,Y=Ne.type,le=Ne.bytesPerElement,ye=Y===i.INT||Y===i.UNSIGNED_INT||ee.gpuType===Ka;if(ee.isInterleavedBufferAttribute){const oe=ee.data,be=oe.stride,Ce=ee.offset;if(oe.isInstancedInterleavedBuffer){for(let ke=0;ke<G.locationSize;ke++)p(G.location+ke,oe.meshPerAttribute);y.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let ke=0;ke<G.locationSize;ke++)g(G.location+ke);i.bindBuffer(i.ARRAY_BUFFER,qe);for(let ke=0;ke<G.locationSize;ke++)M(G.location+ke,ue/G.locationSize,Y,ce,be*le,(Ce+ue/G.locationSize*ke)*le,ye)}else{if(ee.isInstancedBufferAttribute){for(let oe=0;oe<G.locationSize;oe++)p(G.location+oe,ee.meshPerAttribute);y.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let oe=0;oe<G.locationSize;oe++)g(G.location+oe);i.bindBuffer(i.ARRAY_BUFFER,qe);for(let oe=0;oe<G.locationSize;oe++)M(G.location+oe,ue/G.locationSize,Y,ce,ue*le,ue/G.locationSize*oe*le,ye)}}else if(H!==void 0){const ce=H[Q];if(ce!==void 0)switch(ce.length){case 2:i.vertexAttrib2fv(G.location,ce);break;case 3:i.vertexAttrib3fv(G.location,ce);break;case 4:i.vertexAttrib4fv(G.location,ce);break;default:i.vertexAttrib1fv(G.location,ce)}}}}A()}function N(){L();for(const y in n){const R=n[y];for(const z in R){const B=R[z];for(const W in B)h(B[W].object),delete B[W];delete R[z]}delete n[y]}}function C(y){if(n[y.id]===void 0)return;const R=n[y.id];for(const z in R){const B=R[z];for(const W in B)h(B[W].object),delete B[W];delete R[z]}delete n[y.id]}function P(y){for(const R in n){const z=n[R];if(z[y.id]===void 0)continue;const B=z[y.id];for(const W in B)h(B[W].object),delete B[W];delete z[y.id]}}function L(){S(),a=!0,r!==s&&(r=s,c(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:L,resetDefaultState:S,dispose:N,releaseStatesOfGeometry:C,releaseStatesOfProgram:P,initAttributes:_,enableAttribute:g,disableUnusedAttributes:A}}function sp(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function a(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),t.update(h,n,u))}function o(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let m=0;m<u;m++)f+=h[m];t.update(f,n,1)}function l(c,h,u,d){if(u===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let m=0;m<c.length;m++)a(c[m],h[m],d[m]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let m=0;for(let _=0;_<u;_++)m+=h[_]*d[_];t.update(m,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function rp(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const P=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(P){return!(P!==rn&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(P){const L=P===vs&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(P!==En&&n.convert(P)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&P!==Mn&&!L)}function l(P){if(P==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";P="mediump"}return P==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=t.logarithmicDepthBuffer===!0,d=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),A=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),N=m>0,C=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:f,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:A,maxVaryings:M,maxFragmentUniforms:x,vertexTextures:N,maxSamples:C}}function ap(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new kn,o=new Ze,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){const m=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,p=i.get(u);if(!s||m===null||m.length===0||r&&!g)r?h(null):c();else{const A=r?0:n,M=A*4;let x=p.clippingState||null;l.value=x,x=h(m,d,M,f);for(let N=0;N!==M;++N)x[N]=t[N];p.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=A}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,m){const _=u!==null?u.length:0;let g=null;if(_!==0){if(g=l.value,m!==!0||g===null){const p=f+_*4,A=d.matrixWorldInverse;o.getNormalMatrix(A),(g===null||g.length<p)&&(g=new Float32Array(p));for(let M=0,x=f;M!==_;++M,x+=4)a.copy(u[M]).applyMatrix4(A,o),a.normal.toArray(g,x),g[x+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,g}}function op(i){let e=new WeakMap;function t(a,o){return o===ha?a.mapping=Fi:o===ua&&(a.mapping=Oi),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===ha||o===ua)if(e.has(a)){const l=e.get(a).texture;return t(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new _u(l.height);return c.fromEquirectangularTexture(i,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}class xc extends gc{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const Pi=4,jo=[.125,.215,.35,.446,.526,.582],Qn=20,Br=new xc,Ko=new it;let zr=null,Gr=0,Hr=0,Vr=!1;const $n=(1+Math.sqrt(5))/2,wi=1/$n,Zo=[new T(-$n,wi,0),new T($n,wi,0),new T(-wi,0,$n),new T(wi,0,$n),new T(0,$n,-wi),new T(0,$n,wi),new T(-1,1,-1),new T(1,1,-1),new T(-1,1,1),new T(1,1,1)];class Ba{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){zr=this._renderer.getRenderTarget(),Gr=this._renderer.getActiveCubeFace(),Hr=this._renderer.getActiveMipmapLevel(),Vr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Qo(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Jo(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(zr,Gr,Hr),this._renderer.xr.enabled=Vr,e.scissorTest=!1,Hs(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Fi||e.mapping===Oi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),zr=this._renderer.getRenderTarget(),Gr=this._renderer.getActiveCubeFace(),Hr=this._renderer.getActiveMipmapLevel(),Vr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:dn,minFilter:dn,generateMipmaps:!1,type:vs,format:rn,colorSpace:Hi,depthBuffer:!1},s=$o(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=$o(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=lp(r)),this._blurMaterial=cp(r,e,t)}return s}_compileMaterial(e){const t=new D(this._lodPlanes[0],e);this._renderer.compile(t,Br)}_sceneToCubeUV(e,t,n,s){const o=new qt(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(Ko),h.toneMapping=Bn,h.autoClear=!1;const f=new fs({name:"PMREM.Background",side:Bt,depthWrite:!1,depthTest:!1}),m=new D(new Re,f);let _=!1;const g=e.background;g?g.isColor&&(f.color.copy(g),e.background=null,_=!0):(f.color.copy(Ko),_=!0);for(let p=0;p<6;p++){const A=p%3;A===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):A===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));const M=this._cubeSize;Hs(s,A*M,p>2?M:0,M,M),h.setRenderTarget(s),_&&h.render(m,o),h.render(e,o)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=d,h.autoClear=u,e.background=g}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===Fi||e.mapping===Oi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Qo()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Jo());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new D(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;const l=this._cubeSize;Hs(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,Br)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Zo[(s-r-1)%Zo.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new D(this._lodPlanes[s],c),d=c.uniforms,f=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Qn-1),_=r/m,g=isFinite(r)?1+Math.floor(h*_):Qn;g>Qn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Qn}`);const p=[];let A=0;for(let P=0;P<Qn;++P){const L=P/_,S=Math.exp(-L*L/2);p.push(S),P===0?A+=S:P<g&&(A+=2*S)}for(let P=0;P<p.length;P++)p[P]=p[P]/A;d.envMap.value=e.texture,d.samples.value=g,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:M}=this;d.dTheta.value=m,d.mipInt.value=M-n;const x=this._sizeLods[s],N=3*x*(s>M-Pi?s-M+Pi:0),C=4*(this._cubeSize-x);Hs(t,N,C,3*x,2*x),l.setRenderTarget(t),l.render(u,Br)}}function lp(i){const e=[],t=[],n=[];let s=i;const r=i-Pi+1+jo.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);t.push(o);let l=1/o;a>i-Pi?l=jo[a-i+Pi-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,m=6,_=3,g=2,p=1,A=new Float32Array(_*m*f),M=new Float32Array(g*m*f),x=new Float32Array(p*m*f);for(let C=0;C<f;C++){const P=C%3*2/3-1,L=C>2?0:-1,S=[P,L,0,P+2/3,L,0,P+2/3,L+1,0,P,L,0,P+2/3,L+1,0,P,L+1,0];A.set(S,_*m*C),M.set(d,g*m*C);const y=[C,C,C,C,C,C];x.set(y,p*m*C)}const N=new Dt;N.setAttribute("position",new Jt(A,_)),N.setAttribute("uv",new Jt(M,g)),N.setAttribute("faceIndex",new Jt(x,p)),e.push(N),s>Pi&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function $o(i,e,t){const n=new si(i,e,t);return n.texture.mapping=hr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Hs(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function cp(i,e,t){const n=new Float32Array(Qn),s=new T(0,1,0);return new Hn({name:"SphericalGaussianBlur",defines:{n:Qn,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:so(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:On,depthTest:!1,depthWrite:!1})}function Jo(){return new Hn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:so(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:On,depthTest:!1,depthWrite:!1})}function Qo(){return new Hn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:so(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:On,depthTest:!1,depthWrite:!1})}function so(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function hp(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===ha||l===ua,h=l===Fi||l===Oi;if(c||h){let u=e.get(o);const d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new Ba(i)),u=c?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return c&&f&&f.height>0||h&&f&&s(f)?(t===null&&(t=new Ba(i)),u=c?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function up(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&ts("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function dp(i,e,t,n){const s={},r=new WeakMap;function a(u){const d=u.target;d.index!==null&&e.remove(d.index);for(const m in d.attributes)e.remove(d.attributes[m]);for(const m in d.morphAttributes){const _=d.morphAttributes[m];for(let g=0,p=_.length;g<p;g++)e.remove(_[g])}d.removeEventListener("dispose",a),delete s[d.id];const f=r.get(d);f&&(e.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function l(u){const d=u.attributes;for(const m in d)e.update(d[m],i.ARRAY_BUFFER);const f=u.morphAttributes;for(const m in f){const _=f[m];for(let g=0,p=_.length;g<p;g++)e.update(_[g],i.ARRAY_BUFFER)}}function c(u){const d=[],f=u.index,m=u.attributes.position;let _=0;if(f!==null){const A=f.array;_=f.version;for(let M=0,x=A.length;M<x;M+=3){const N=A[M+0],C=A[M+1],P=A[M+2];d.push(N,C,C,P,P,N)}}else if(m!==void 0){const A=m.array;_=m.version;for(let M=0,x=A.length/3-1;M<x;M+=3){const N=M+0,C=M+1,P=M+2;d.push(N,C,C,P,P,N)}}else return;const g=new(cc(d)?pc:fc)(d,1);g.version=_;const p=r.get(u);p&&e.remove(p),r.set(u,g)}function h(u){const d=r.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function fp(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){i.drawElements(n,f,r,d*a),t.update(f,n,1)}function c(d,f,m){m!==0&&(i.drawElementsInstanced(n,f,r,d*a,m),t.update(f,n,m))}function h(d,f,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,m);let g=0;for(let p=0;p<m;p++)g+=f[p];t.update(g,n,1)}function u(d,f,m,_){if(m===0)return;const g=e.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<d.length;p++)c(d[p]/a,f[p],_[p]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,_,0,m);let p=0;for(let A=0;A<m;A++)p+=f[A]*_[A];t.update(p,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function pp(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function mp(i,e,t){const n=new WeakMap,s=new dt;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let y=function(){L.dispose(),n.delete(o),o.removeEventListener("dispose",y)};var f=y;d!==void 0&&d.texture.dispose();const m=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],A=o.morphAttributes.normal||[],M=o.morphAttributes.color||[];let x=0;m===!0&&(x=1),_===!0&&(x=2),g===!0&&(x=3);let N=o.attributes.position.count*x,C=1;N>e.maxTextureSize&&(C=Math.ceil(N/e.maxTextureSize),N=e.maxTextureSize);const P=new Float32Array(N*C*4*u),L=new uc(P,N,C,u);L.type=Mn,L.needsUpdate=!0;const S=x*4;for(let R=0;R<u;R++){const z=p[R],B=A[R],W=M[R],q=N*C*4*R;for(let H=0;H<z.count;H++){const Q=H*S;m===!0&&(s.fromBufferAttribute(z,H),P[q+Q+0]=s.x,P[q+Q+1]=s.y,P[q+Q+2]=s.z,P[q+Q+3]=0),_===!0&&(s.fromBufferAttribute(B,H),P[q+Q+4]=s.x,P[q+Q+5]=s.y,P[q+Q+6]=s.z,P[q+Q+7]=0),g===!0&&(s.fromBufferAttribute(W,H),P[q+Q+8]=s.x,P[q+Q+9]=s.y,P[q+Q+10]=s.z,P[q+Q+11]=W.itemSize===4?s.w:1)}}d={count:u,texture:L,size:new fe(N,C)},n.set(o,d),o.addEventListener("dispose",y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let m=0;for(let g=0;g<c.length;g++)m+=c[g];const _=o.morphTargetsRelative?1:1-m;l.getUniforms().setValue(i,"morphTargetBaseInfluence",_),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function gp(i,e,t,n){let s=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return u}function a(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}class yc extends zt{constructor(e,t,n,s,r,a,o,l,c,h=Ii){if(h!==Ii&&h!==zi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Ii&&(n=ii),n===void 0&&h===zi&&(n=Bi),super(null,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:an,this.minFilter=l!==void 0?l:an,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const bc=new zt,el=new yc(1,1),Mc=new uc,Sc=new tu,wc=new _c,tl=[],nl=[],il=new Float32Array(16),sl=new Float32Array(9),rl=new Float32Array(4);function Wi(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=tl[s];if(r===void 0&&(r=new Float32Array(s),tl[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Et(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Tt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function pr(i,e){let t=nl[e];t===void 0&&(t=new Int32Array(e),nl[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function _p(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function vp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Et(t,e))return;i.uniform2fv(this.addr,e),Tt(t,e)}}function xp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Et(t,e))return;i.uniform3fv(this.addr,e),Tt(t,e)}}function yp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Et(t,e))return;i.uniform4fv(this.addr,e),Tt(t,e)}}function bp(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Et(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Tt(t,e)}else{if(Et(t,n))return;rl.set(n),i.uniformMatrix2fv(this.addr,!1,rl),Tt(t,n)}}function Mp(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Et(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Tt(t,e)}else{if(Et(t,n))return;sl.set(n),i.uniformMatrix3fv(this.addr,!1,sl),Tt(t,n)}}function Sp(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Et(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Tt(t,e)}else{if(Et(t,n))return;il.set(n),i.uniformMatrix4fv(this.addr,!1,il),Tt(t,n)}}function wp(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Ep(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Et(t,e))return;i.uniform2iv(this.addr,e),Tt(t,e)}}function Tp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Et(t,e))return;i.uniform3iv(this.addr,e),Tt(t,e)}}function Ap(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Et(t,e))return;i.uniform4iv(this.addr,e),Tt(t,e)}}function Rp(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Pp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Et(t,e))return;i.uniform2uiv(this.addr,e),Tt(t,e)}}function Cp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Et(t,e))return;i.uniform3uiv(this.addr,e),Tt(t,e)}}function Lp(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Et(t,e))return;i.uniform4uiv(this.addr,e),Tt(t,e)}}function Dp(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(el.compareFunction=lc,r=el):r=bc,t.setTexture2D(e||r,s)}function Ip(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Sc,s)}function Up(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||wc,s)}function Np(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Mc,s)}function kp(i){switch(i){case 5126:return _p;case 35664:return vp;case 35665:return xp;case 35666:return yp;case 35674:return bp;case 35675:return Mp;case 35676:return Sp;case 5124:case 35670:return wp;case 35667:case 35671:return Ep;case 35668:case 35672:return Tp;case 35669:case 35673:return Ap;case 5125:return Rp;case 36294:return Pp;case 36295:return Cp;case 36296:return Lp;case 35678:case 36198:case 36298:case 36306:case 35682:return Dp;case 35679:case 36299:case 36307:return Ip;case 35680:case 36300:case 36308:case 36293:return Up;case 36289:case 36303:case 36311:case 36292:return Np}}function Fp(i,e){i.uniform1fv(this.addr,e)}function Op(i,e){const t=Wi(e,this.size,2);i.uniform2fv(this.addr,t)}function Bp(i,e){const t=Wi(e,this.size,3);i.uniform3fv(this.addr,t)}function zp(i,e){const t=Wi(e,this.size,4);i.uniform4fv(this.addr,t)}function Gp(i,e){const t=Wi(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Hp(i,e){const t=Wi(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Vp(i,e){const t=Wi(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Wp(i,e){i.uniform1iv(this.addr,e)}function Xp(i,e){i.uniform2iv(this.addr,e)}function qp(i,e){i.uniform3iv(this.addr,e)}function Yp(i,e){i.uniform4iv(this.addr,e)}function jp(i,e){i.uniform1uiv(this.addr,e)}function Kp(i,e){i.uniform2uiv(this.addr,e)}function Zp(i,e){i.uniform3uiv(this.addr,e)}function $p(i,e){i.uniform4uiv(this.addr,e)}function Jp(i,e,t){const n=this.cache,s=e.length,r=pr(t,s);Et(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||bc,r[a])}function Qp(i,e,t){const n=this.cache,s=e.length,r=pr(t,s);Et(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Sc,r[a])}function em(i,e,t){const n=this.cache,s=e.length,r=pr(t,s);Et(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||wc,r[a])}function tm(i,e,t){const n=this.cache,s=e.length,r=pr(t,s);Et(n,r)||(i.uniform1iv(this.addr,r),Tt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Mc,r[a])}function nm(i){switch(i){case 5126:return Fp;case 35664:return Op;case 35665:return Bp;case 35666:return zp;case 35674:return Gp;case 35675:return Hp;case 35676:return Vp;case 5124:case 35670:return Wp;case 35667:case 35671:return Xp;case 35668:case 35672:return qp;case 35669:case 35673:return Yp;case 5125:return jp;case 36294:return Kp;case 36295:return Zp;case 36296:return $p;case 35678:case 36198:case 36298:case 36306:case 35682:return Jp;case 35679:case 36299:case 36307:return Qp;case 35680:case 36300:case 36308:case 36293:return em;case 36289:case 36303:case 36311:case 36292:return tm}}class im{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=kp(t.type)}}class sm{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=nm(t.type)}}class rm{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const Wr=/(\w+)(\])?(\[|\.)?/g;function al(i,e){i.seq.push(e),i.map[e.id]=e}function am(i,e,t){const n=i.name,s=n.length;for(Wr.lastIndex=0;;){const r=Wr.exec(n),a=Wr.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){al(t,c===void 0?new im(o,i,e):new sm(o,i,e));break}else{let u=t.map[o];u===void 0&&(u=new rm(o),al(t,u)),t=u}}}class ir{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);am(r,a,this)}}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function ol(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const om=37297;let lm=0;function cm(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const ll=new Ze;function hm(i){st._getMatrix(ll,st.workingColorSpace,i);const e=`mat3( ${ll.elements.map(t=>t.toFixed(4))} )`;switch(st.getTransfer(i)){case ur:return[e,"LinearTransferOETF"];case ht:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function cl(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+cm(i.getShaderSource(e),a)}else return s}function um(i,e){const t=hm(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function dm(i,e){let t;switch(e){case ph:t="Linear";break;case mh:t="Reinhard";break;case gh:t="Cineon";break;case Kl:t="ACESFilmic";break;case vh:t="AgX";break;case xh:t="Neutral";break;case _h:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Vs=new T;function fm(){st.getLuminanceCoefficients(Vs);const i=Vs.x.toFixed(4),e=Vs.y.toFixed(4),t=Vs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function pm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ns).join(`
`)}function mm(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function gm(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function ns(i){return i!==""}function hl(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function ul(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const _m=/^[ \t]*#include +<([\w\d./]+)>/gm;function za(i){return i.replace(_m,xm)}const vm=new Map;function xm(i,e){let t=Qe[e];if(t===void 0){const n=vm.get(e);if(n!==void 0)t=Qe[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return za(t)}const ym=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function dl(i){return i.replace(ym,bm)}function bm(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function fl(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Mm(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===ja?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Yl?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===bn&&(e="SHADOWMAP_TYPE_VSM"),e}function Sm(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Fi:case Oi:e="ENVMAP_TYPE_CUBE";break;case hr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function wm(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Oi:e="ENVMAP_MODE_REFRACTION";break}return e}function Em(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case jl:e="ENVMAP_BLENDING_MULTIPLY";break;case dh:e="ENVMAP_BLENDING_MIX";break;case fh:e="ENVMAP_BLENDING_ADD";break}return e}function Tm(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Am(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=Mm(t),c=Sm(t),h=wm(t),u=Em(t),d=Tm(t),f=pm(t),m=mm(r),_=s.createProgram();let g,p,A=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(ns).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(ns).join(`
`),p.length>0&&(p+=`
`)):(g=[fl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ns).join(`
`),p=[fl(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Bn?"#define TONE_MAPPING":"",t.toneMapping!==Bn?Qe.tonemapping_pars_fragment:"",t.toneMapping!==Bn?dm("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Qe.colorspace_pars_fragment,um("linearToOutputTexel",t.outputColorSpace),fm(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ns).join(`
`)),a=za(a),a=hl(a,t),a=ul(a,t),o=za(o),o=hl(o,t),o=ul(o,t),a=dl(a),o=dl(o),t.isRawShaderMaterial!==!0&&(A=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",t.glslVersion===To?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===To?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const M=A+g+a,x=A+p+o,N=ol(s,s.VERTEX_SHADER,M),C=ol(s,s.FRAGMENT_SHADER,x);s.attachShader(_,N),s.attachShader(_,C),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function P(R){if(i.debug.checkShaderErrors){const z=s.getProgramInfoLog(_).trim(),B=s.getShaderInfoLog(N).trim(),W=s.getShaderInfoLog(C).trim();let q=!0,H=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(q=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,N,C);else{const Q=cl(s,N,"vertex"),G=cl(s,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+z+`
`+Q+`
`+G)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(B===""||W==="")&&(H=!1);H&&(R.diagnostics={runnable:q,programLog:z,vertexShader:{log:B,prefix:g},fragmentShader:{log:W,prefix:p}})}s.deleteShader(N),s.deleteShader(C),L=new ir(s,_),S=gm(s,_)}let L;this.getUniforms=function(){return L===void 0&&P(this),L};let S;this.getAttributes=function(){return S===void 0&&P(this),S};let y=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=s.getProgramParameter(_,om)),y},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=lm++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=N,this.fragmentShader=C,this}let Rm=0;class Pm{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Cm(e),t.set(e,n)),n}}class Cm{constructor(e){this.id=Rm++,this.code=e,this.usedTimes=0}}function Lm(i,e,t,n,s,r,a){const o=new no,l=new Pm,c=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures;let f=s.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return c.add(S),S===0?"uv":`uv${S}`}function g(S,y,R,z,B){const W=z.fog,q=B.geometry,H=S.isMeshStandardMaterial?z.environment:null,Q=(S.isMeshStandardMaterial?t:e).get(S.envMap||H),G=Q&&Q.mapping===hr?Q.image.height:null,ee=m[S.type];S.precision!==null&&(f=s.getMaxPrecision(S.precision),f!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",f,"instead."));const ce=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,ue=ce!==void 0?ce.length:0;let Ne=0;q.morphAttributes.position!==void 0&&(Ne=1),q.morphAttributes.normal!==void 0&&(Ne=2),q.morphAttributes.color!==void 0&&(Ne=3);let qe,Y,le,ye;if(ee){const Fe=un[ee];qe=Fe.vertexShader,Y=Fe.fragmentShader}else qe=S.vertexShader,Y=S.fragmentShader,l.update(S),le=l.getVertexShaderID(S),ye=l.getFragmentShaderID(S);const oe=i.getRenderTarget(),be=i.state.buffers.depth.getReversed(),Ce=B.isInstancedMesh===!0,ke=B.isBatchedMesh===!0,We=!!S.map,J=!!S.matcap,ae=!!Q,E=!!S.aoMap,re=!!S.lightMap,Z=!!S.bumpMap,he=!!S.normalMap,te=!!S.displacementMap,Me=!!S.emissiveMap,pe=!!S.metalnessMap,w=!!S.roughnessMap,v=S.anisotropy>0,O=S.clearcoat>0,I=S.dispersion>0,ne=S.iridescence>0,$=S.sheen>0,Ie=S.transmission>0,_e=v&&!!S.anisotropyMap,Ee=O&&!!S.clearcoatMap,Ae=O&&!!S.clearcoatNormalMap,K=O&&!!S.clearcoatRoughnessMap,de=ne&&!!S.iridescenceMap,Le=ne&&!!S.iridescenceThicknessMap,He=$&&!!S.sheenColorMap,De=$&&!!S.sheenRoughnessMap,$e=!!S.specularMap,Ye=!!S.specularColorMap,tt=!!S.specularIntensityMap,U=Ie&&!!S.transmissionMap,xe=Ie&&!!S.thicknessMap,j=!!S.gradientMap,ie=!!S.alphaMap,Se=S.alphaTest>0,we=!!S.alphaHash,Xe=!!S.extensions;let Ue=Bn;S.toneMapped&&(oe===null||oe.isXRRenderTarget===!0)&&(Ue=i.toneMapping);const me={shaderID:ee,shaderType:S.type,shaderName:S.name,vertexShader:qe,fragmentShader:Y,defines:S.defines,customVertexShaderID:le,customFragmentShaderID:ye,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:f,batching:ke,batchingColor:ke&&B._colorsTexture!==null,instancing:Ce,instancingColor:Ce&&B.instanceColor!==null,instancingMorph:Ce&&B.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:oe===null?i.outputColorSpace:oe.isXRRenderTarget===!0?oe.texture.colorSpace:Hi,alphaToCoverage:!!S.alphaToCoverage,map:We,matcap:J,envMap:ae,envMapMode:ae&&Q.mapping,envMapCubeUVHeight:G,aoMap:E,lightMap:re,bumpMap:Z,normalMap:he,displacementMap:d&&te,emissiveMap:Me,normalMapObjectSpace:he&&S.normalMapType===Sh,normalMapTangentSpace:he&&S.normalMapType===oc,metalnessMap:pe,roughnessMap:w,anisotropy:v,anisotropyMap:_e,clearcoat:O,clearcoatMap:Ee,clearcoatNormalMap:Ae,clearcoatRoughnessMap:K,dispersion:I,iridescence:ne,iridescenceMap:de,iridescenceThicknessMap:Le,sheen:$,sheenColorMap:He,sheenRoughnessMap:De,specularMap:$e,specularColorMap:Ye,specularIntensityMap:tt,transmission:Ie,transmissionMap:U,thicknessMap:xe,gradientMap:j,opaque:S.transparent===!1&&S.blending===Di&&S.alphaToCoverage===!1,alphaMap:ie,alphaTest:Se,alphaHash:we,combine:S.combine,mapUv:We&&_(S.map.channel),aoMapUv:E&&_(S.aoMap.channel),lightMapUv:re&&_(S.lightMap.channel),bumpMapUv:Z&&_(S.bumpMap.channel),normalMapUv:he&&_(S.normalMap.channel),displacementMapUv:te&&_(S.displacementMap.channel),emissiveMapUv:Me&&_(S.emissiveMap.channel),metalnessMapUv:pe&&_(S.metalnessMap.channel),roughnessMapUv:w&&_(S.roughnessMap.channel),anisotropyMapUv:_e&&_(S.anisotropyMap.channel),clearcoatMapUv:Ee&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:Ae&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:K&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:de&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:Le&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:He&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:De&&_(S.sheenRoughnessMap.channel),specularMapUv:$e&&_(S.specularMap.channel),specularColorMapUv:Ye&&_(S.specularColorMap.channel),specularIntensityMapUv:tt&&_(S.specularIntensityMap.channel),transmissionMapUv:U&&_(S.transmissionMap.channel),thicknessMapUv:xe&&_(S.thicknessMap.channel),alphaMapUv:ie&&_(S.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(he||v),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!q.attributes.uv&&(We||ie),fog:!!W,useFog:S.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:be,skinning:B.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:ue,morphTextureStride:Ne,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ue,decodeVideoTexture:We&&S.map.isVideoTexture===!0&&st.getTransfer(S.map.colorSpace)===ht,decodeVideoTextureEmissive:Me&&S.emissiveMap.isVideoTexture===!0&&st.getTransfer(S.emissiveMap.colorSpace)===ht,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Mt,flipSided:S.side===Bt,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:Xe&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Xe&&S.extensions.multiDraw===!0||ke)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return me.vertexUv1s=c.has(1),me.vertexUv2s=c.has(2),me.vertexUv3s=c.has(3),c.clear(),me}function p(S){const y=[];if(S.shaderID?y.push(S.shaderID):(y.push(S.customVertexShaderID),y.push(S.customFragmentShaderID)),S.defines!==void 0)for(const R in S.defines)y.push(R),y.push(S.defines[R]);return S.isRawShaderMaterial===!1&&(A(y,S),M(y,S),y.push(i.outputColorSpace)),y.push(S.customProgramCacheKey),y.join()}function A(S,y){S.push(y.precision),S.push(y.outputColorSpace),S.push(y.envMapMode),S.push(y.envMapCubeUVHeight),S.push(y.mapUv),S.push(y.alphaMapUv),S.push(y.lightMapUv),S.push(y.aoMapUv),S.push(y.bumpMapUv),S.push(y.normalMapUv),S.push(y.displacementMapUv),S.push(y.emissiveMapUv),S.push(y.metalnessMapUv),S.push(y.roughnessMapUv),S.push(y.anisotropyMapUv),S.push(y.clearcoatMapUv),S.push(y.clearcoatNormalMapUv),S.push(y.clearcoatRoughnessMapUv),S.push(y.iridescenceMapUv),S.push(y.iridescenceThicknessMapUv),S.push(y.sheenColorMapUv),S.push(y.sheenRoughnessMapUv),S.push(y.specularMapUv),S.push(y.specularColorMapUv),S.push(y.specularIntensityMapUv),S.push(y.transmissionMapUv),S.push(y.thicknessMapUv),S.push(y.combine),S.push(y.fogExp2),S.push(y.sizeAttenuation),S.push(y.morphTargetsCount),S.push(y.morphAttributeCount),S.push(y.numDirLights),S.push(y.numPointLights),S.push(y.numSpotLights),S.push(y.numSpotLightMaps),S.push(y.numHemiLights),S.push(y.numRectAreaLights),S.push(y.numDirLightShadows),S.push(y.numPointLightShadows),S.push(y.numSpotLightShadows),S.push(y.numSpotLightShadowsWithMaps),S.push(y.numLightProbes),S.push(y.shadowMapType),S.push(y.toneMapping),S.push(y.numClippingPlanes),S.push(y.numClipIntersection),S.push(y.depthPacking)}function M(S,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),S.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reverseDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),S.push(o.mask)}function x(S){const y=m[S.type];let R;if(y){const z=un[y];R=fu.clone(z.uniforms)}else R=S.uniforms;return R}function N(S,y){let R;for(let z=0,B=h.length;z<B;z++){const W=h[z];if(W.cacheKey===y){R=W,++R.usedTimes;break}}return R===void 0&&(R=new Am(i,y,S,r),h.push(R)),R}function C(S){if(--S.usedTimes===0){const y=h.indexOf(S);h[y]=h[h.length-1],h.pop(),S.destroy()}}function P(S){l.remove(S)}function L(){l.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:x,acquireProgram:N,releaseProgram:C,releaseShaderCache:P,programs:h,dispose:L}}function Dm(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Im(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function pl(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function ml(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u,d,f,m,_,g){let p=i[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:m,renderOrder:u.renderOrder,z:_,group:g},i[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=m,p.renderOrder=u.renderOrder,p.z=_,p.group=g),e++,p}function o(u,d,f,m,_,g){const p=a(u,d,f,m,_,g);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):t.push(p)}function l(u,d,f,m,_,g){const p=a(u,d,f,m,_,g);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):t.unshift(p)}function c(u,d){t.length>1&&t.sort(u||Im),n.length>1&&n.sort(d||pl),s.length>1&&s.sort(d||pl)}function h(){for(let u=e,d=i.length;u<d;u++){const f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function Um(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new ml,i.set(n,[a])):s>=r.length?(a=new ml,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Nm(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new T,color:new it};break;case"SpotLight":t={position:new T,direction:new T,color:new it,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new T,color:new it,distance:0,decay:0};break;case"HemisphereLight":t={direction:new T,skyColor:new it,groundColor:new it};break;case"RectAreaLight":t={color:new it,position:new T,halfWidth:new T,halfHeight:new T};break}return i[e.id]=t,t}}}function km(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let Fm=0;function Om(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Bm(i){const e=new Nm,t=km(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new T);const s=new T,r=new ft,a=new ft;function o(c){let h=0,u=0,d=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let f=0,m=0,_=0,g=0,p=0,A=0,M=0,x=0,N=0,C=0,P=0;c.sort(Om);for(let S=0,y=c.length;S<y;S++){const R=c[S],z=R.color,B=R.intensity,W=R.distance,q=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)h+=z.r*B,u+=z.g*B,d+=z.b*B;else if(R.isLightProbe){for(let H=0;H<9;H++)n.probe[H].addScaledVector(R.sh.coefficients[H],B);P++}else if(R.isDirectionalLight){const H=e.get(R);if(H.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){const Q=R.shadow,G=t.get(R);G.shadowIntensity=Q.intensity,G.shadowBias=Q.bias,G.shadowNormalBias=Q.normalBias,G.shadowRadius=Q.radius,G.shadowMapSize=Q.mapSize,n.directionalShadow[f]=G,n.directionalShadowMap[f]=q,n.directionalShadowMatrix[f]=R.shadow.matrix,A++}n.directional[f]=H,f++}else if(R.isSpotLight){const H=e.get(R);H.position.setFromMatrixPosition(R.matrixWorld),H.color.copy(z).multiplyScalar(B),H.distance=W,H.coneCos=Math.cos(R.angle),H.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),H.decay=R.decay,n.spot[_]=H;const Q=R.shadow;if(R.map&&(n.spotLightMap[N]=R.map,N++,Q.updateMatrices(R),R.castShadow&&C++),n.spotLightMatrix[_]=Q.matrix,R.castShadow){const G=t.get(R);G.shadowIntensity=Q.intensity,G.shadowBias=Q.bias,G.shadowNormalBias=Q.normalBias,G.shadowRadius=Q.radius,G.shadowMapSize=Q.mapSize,n.spotShadow[_]=G,n.spotShadowMap[_]=q,x++}_++}else if(R.isRectAreaLight){const H=e.get(R);H.color.copy(z).multiplyScalar(B),H.halfWidth.set(R.width*.5,0,0),H.halfHeight.set(0,R.height*.5,0),n.rectArea[g]=H,g++}else if(R.isPointLight){const H=e.get(R);if(H.color.copy(R.color).multiplyScalar(R.intensity),H.distance=R.distance,H.decay=R.decay,R.castShadow){const Q=R.shadow,G=t.get(R);G.shadowIntensity=Q.intensity,G.shadowBias=Q.bias,G.shadowNormalBias=Q.normalBias,G.shadowRadius=Q.radius,G.shadowMapSize=Q.mapSize,G.shadowCameraNear=Q.camera.near,G.shadowCameraFar=Q.camera.far,n.pointShadow[m]=G,n.pointShadowMap[m]=q,n.pointShadowMatrix[m]=R.shadow.matrix,M++}n.point[m]=H,m++}else if(R.isHemisphereLight){const H=e.get(R);H.skyColor.copy(R.color).multiplyScalar(B),H.groundColor.copy(R.groundColor).multiplyScalar(B),n.hemi[p]=H,p++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Te.LTC_FLOAT_1,n.rectAreaLTC2=Te.LTC_FLOAT_2):(n.rectAreaLTC1=Te.LTC_HALF_1,n.rectAreaLTC2=Te.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const L=n.hash;(L.directionalLength!==f||L.pointLength!==m||L.spotLength!==_||L.rectAreaLength!==g||L.hemiLength!==p||L.numDirectionalShadows!==A||L.numPointShadows!==M||L.numSpotShadows!==x||L.numSpotMaps!==N||L.numLightProbes!==P)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=g,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=A,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=x+N-C,n.spotLightMap.length=N,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=P,L.directionalLength=f,L.pointLength=m,L.spotLength=_,L.rectAreaLength=g,L.hemiLength=p,L.numDirectionalShadows=A,L.numPointShadows=M,L.numSpotShadows=x,L.numSpotMaps=N,L.numLightProbes=P,n.version=Fm++)}function l(c,h){let u=0,d=0,f=0,m=0,_=0;const g=h.matrixWorldInverse;for(let p=0,A=c.length;p<A;p++){const M=c[p];if(M.isDirectionalLight){const x=n.directional[u];x.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(g),u++}else if(M.isSpotLight){const x=n.spot[f];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(g),x.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(g),f++}else if(M.isRectAreaLight){const x=n.rectArea[m];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(g),a.identity(),r.copy(M.matrixWorld),r.premultiply(g),a.extractRotation(r),x.halfWidth.set(M.width*.5,0,0),x.halfHeight.set(0,M.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),m++}else if(M.isPointLight){const x=n.point[d];x.position.setFromMatrixPosition(M.matrixWorld),x.position.applyMatrix4(g),d++}else if(M.isHemisphereLight){const x=n.hemi[_];x.direction.setFromMatrixPosition(M.matrixWorld),x.direction.transformDirection(g),_++}}}return{setup:o,setupView:l,state:n}}function gl(i){const e=new Bm(i),t=[],n=[];function s(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function a(h){n.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function zm(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new gl(i),e.set(s,[o])):r>=a.length?(o=new gl(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}class Gm extends Vi{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=bh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Hm extends Vi{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const Vm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Wm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Xm(i,e,t){let n=new io;const s=new fe,r=new fe,a=new dt,o=new Gm({depthPacking:Mh}),l=new Hm,c={},h=t.maxTextureSize,u={[zn]:Bt,[Bt]:zn,[Mt]:Mt},d=new Hn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new fe},radius:{value:4}},vertexShader:Vm,fragmentShader:Wm}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const m=new Dt;m.setAttribute("position",new Jt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new D(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ja;let p=this.type;this.render=function(C,P,L){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||C.length===0)return;const S=i.getRenderTarget(),y=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),z=i.state;z.setBlending(On),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);const B=p!==bn&&this.type===bn,W=p===bn&&this.type!==bn;for(let q=0,H=C.length;q<H;q++){const Q=C[q],G=Q.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);const ee=G.getFrameExtents();if(s.multiply(ee),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ee.x),s.x=r.x*ee.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ee.y),s.y=r.y*ee.y,G.mapSize.y=r.y)),G.map===null||B===!0||W===!0){const ue=this.type!==bn?{minFilter:an,magFilter:an}:{};G.map!==null&&G.map.dispose(),G.map=new si(s.x,s.y,ue),G.map.texture.name=Q.name+".shadowMap",G.camera.updateProjectionMatrix()}i.setRenderTarget(G.map),i.clear();const ce=G.getViewportCount();for(let ue=0;ue<ce;ue++){const Ne=G.getViewport(ue);a.set(r.x*Ne.x,r.y*Ne.y,r.x*Ne.z,r.y*Ne.w),z.viewport(a),G.updateMatrices(Q,ue),n=G.getFrustum(),x(P,L,G.camera,Q,this.type)}G.isPointLightShadow!==!0&&this.type===bn&&A(G,L),G.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(S,y,R)};function A(C,P){const L=e.update(_);d.defines.VSM_SAMPLES!==C.blurSamples&&(d.defines.VSM_SAMPLES=C.blurSamples,f.defines.VSM_SAMPLES=C.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new si(s.x,s.y)),d.uniforms.shadow_pass.value=C.map.texture,d.uniforms.resolution.value=C.mapSize,d.uniforms.radius.value=C.radius,i.setRenderTarget(C.mapPass),i.clear(),i.renderBufferDirect(P,null,L,d,_,null),f.uniforms.shadow_pass.value=C.mapPass.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,i.setRenderTarget(C.map),i.clear(),i.renderBufferDirect(P,null,L,f,_,null)}function M(C,P,L,S){let y=null;const R=L.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(R!==void 0)y=R;else if(y=L.isPointLight===!0?l:o,i.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0){const z=y.uuid,B=P.uuid;let W=c[z];W===void 0&&(W={},c[z]=W);let q=W[B];q===void 0&&(q=y.clone(),W[B]=q,P.addEventListener("dispose",N)),y=q}if(y.visible=P.visible,y.wireframe=P.wireframe,S===bn?y.side=P.shadowSide!==null?P.shadowSide:P.side:y.side=P.shadowSide!==null?P.shadowSide:u[P.side],y.alphaMap=P.alphaMap,y.alphaTest=P.alphaTest,y.map=P.map,y.clipShadows=P.clipShadows,y.clippingPlanes=P.clippingPlanes,y.clipIntersection=P.clipIntersection,y.displacementMap=P.displacementMap,y.displacementScale=P.displacementScale,y.displacementBias=P.displacementBias,y.wireframeLinewidth=P.wireframeLinewidth,y.linewidth=P.linewidth,L.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const z=i.properties.get(y);z.light=L}return y}function x(C,P,L,S,y){if(C.visible===!1)return;if(C.layers.test(P.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&y===bn)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,C.matrixWorld);const B=e.update(C),W=C.material;if(Array.isArray(W)){const q=B.groups;for(let H=0,Q=q.length;H<Q;H++){const G=q[H],ee=W[G.materialIndex];if(ee&&ee.visible){const ce=M(C,ee,S,y);C.onBeforeShadow(i,C,P,L,B,ce,G),i.renderBufferDirect(L,null,B,ce,C,G),C.onAfterShadow(i,C,P,L,B,ce,G)}}}else if(W.visible){const q=M(C,W,S,y);C.onBeforeShadow(i,C,P,L,B,q,null),i.renderBufferDirect(L,null,B,q,C,null),C.onAfterShadow(i,C,P,L,B,q,null)}}const z=C.children;for(let B=0,W=z.length;B<W;B++)x(z[B],P,L,S,y)}function N(C){C.target.removeEventListener("dispose",N);for(const L in c){const S=c[L],y=C.target.uuid;y in S&&(S[y].dispose(),delete S[y])}}}const qm={[ia]:sa,[ra]:la,[aa]:ca,[ki]:oa,[sa]:ia,[la]:ra,[ca]:aa,[oa]:ki};function Ym(i,e){function t(){let U=!1;const xe=new dt;let j=null;const ie=new dt(0,0,0,0);return{setMask:function(Se){j!==Se&&!U&&(i.colorMask(Se,Se,Se,Se),j=Se)},setLocked:function(Se){U=Se},setClear:function(Se,we,Xe,Ue,me){me===!0&&(Se*=Ue,we*=Ue,Xe*=Ue),xe.set(Se,we,Xe,Ue),ie.equals(xe)===!1&&(i.clearColor(Se,we,Xe,Ue),ie.copy(xe))},reset:function(){U=!1,j=null,ie.set(-1,0,0,0)}}}function n(){let U=!1,xe=!1,j=null,ie=null,Se=null;return{setReversed:function(we){if(xe!==we){const Xe=e.get("EXT_clip_control");xe?Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.ZERO_TO_ONE_EXT):Xe.clipControlEXT(Xe.LOWER_LEFT_EXT,Xe.NEGATIVE_ONE_TO_ONE_EXT);const Ue=Se;Se=null,this.setClear(Ue)}xe=we},getReversed:function(){return xe},setTest:function(we){we?oe(i.DEPTH_TEST):be(i.DEPTH_TEST)},setMask:function(we){j!==we&&!U&&(i.depthMask(we),j=we)},setFunc:function(we){if(xe&&(we=qm[we]),ie!==we){switch(we){case ia:i.depthFunc(i.NEVER);break;case sa:i.depthFunc(i.ALWAYS);break;case ra:i.depthFunc(i.LESS);break;case ki:i.depthFunc(i.LEQUAL);break;case aa:i.depthFunc(i.EQUAL);break;case oa:i.depthFunc(i.GEQUAL);break;case la:i.depthFunc(i.GREATER);break;case ca:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ie=we}},setLocked:function(we){U=we},setClear:function(we){Se!==we&&(xe&&(we=1-we),i.clearDepth(we),Se=we)},reset:function(){U=!1,j=null,ie=null,Se=null,xe=!1}}}function s(){let U=!1,xe=null,j=null,ie=null,Se=null,we=null,Xe=null,Ue=null,me=null;return{setTest:function(Fe){U||(Fe?oe(i.STENCIL_TEST):be(i.STENCIL_TEST))},setMask:function(Fe){xe!==Fe&&!U&&(i.stencilMask(Fe),xe=Fe)},setFunc:function(Fe,Je,ct){(j!==Fe||ie!==Je||Se!==ct)&&(i.stencilFunc(Fe,Je,ct),j=Fe,ie=Je,Se=ct)},setOp:function(Fe,Je,ct){(we!==Fe||Xe!==Je||Ue!==ct)&&(i.stencilOp(Fe,Je,ct),we=Fe,Xe=Je,Ue=ct)},setLocked:function(Fe){U=Fe},setClear:function(Fe){me!==Fe&&(i.clearStencil(Fe),me=Fe)},reset:function(){U=!1,xe=null,j=null,ie=null,Se=null,we=null,Xe=null,Ue=null,me=null}}}const r=new t,a=new n,o=new s,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,f=[],m=null,_=!1,g=null,p=null,A=null,M=null,x=null,N=null,C=null,P=new it(0,0,0),L=0,S=!1,y=null,R=null,z=null,B=null,W=null;const q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,Q=0;const G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(G)[1]),H=Q>=1):G.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),H=Q>=2);let ee=null,ce={};const ue=i.getParameter(i.SCISSOR_BOX),Ne=i.getParameter(i.VIEWPORT),qe=new dt().fromArray(ue),Y=new dt().fromArray(Ne);function le(U,xe,j,ie){const Se=new Uint8Array(4),we=i.createTexture();i.bindTexture(U,we),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Xe=0;Xe<j;Xe++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(xe,0,i.RGBA,1,1,ie,0,i.RGBA,i.UNSIGNED_BYTE,Se):i.texImage2D(xe+Xe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Se);return we}const ye={};ye[i.TEXTURE_2D]=le(i.TEXTURE_2D,i.TEXTURE_2D,1),ye[i.TEXTURE_CUBE_MAP]=le(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ye[i.TEXTURE_2D_ARRAY]=le(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ye[i.TEXTURE_3D]=le(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),oe(i.DEPTH_TEST),a.setFunc(ki),Z(!1),he(yo),oe(i.CULL_FACE),E(On);function oe(U){h[U]!==!0&&(i.enable(U),h[U]=!0)}function be(U){h[U]!==!1&&(i.disable(U),h[U]=!1)}function Ce(U,xe){return u[U]!==xe?(i.bindFramebuffer(U,xe),u[U]=xe,U===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=xe),U===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=xe),!0):!1}function ke(U,xe){let j=f,ie=!1;if(U){j=d.get(xe),j===void 0&&(j=[],d.set(xe,j));const Se=U.textures;if(j.length!==Se.length||j[0]!==i.COLOR_ATTACHMENT0){for(let we=0,Xe=Se.length;we<Xe;we++)j[we]=i.COLOR_ATTACHMENT0+we;j.length=Se.length,ie=!0}}else j[0]!==i.BACK&&(j[0]=i.BACK,ie=!0);ie&&i.drawBuffers(j)}function We(U){return m!==U?(i.useProgram(U),m=U,!0):!1}const J={[Jn]:i.FUNC_ADD,[Kc]:i.FUNC_SUBTRACT,[Zc]:i.FUNC_REVERSE_SUBTRACT};J[$c]=i.MIN,J[Jc]=i.MAX;const ae={[Qc]:i.ZERO,[eh]:i.ONE,[th]:i.SRC_COLOR,[ta]:i.SRC_ALPHA,[oh]:i.SRC_ALPHA_SATURATE,[rh]:i.DST_COLOR,[ih]:i.DST_ALPHA,[nh]:i.ONE_MINUS_SRC_COLOR,[na]:i.ONE_MINUS_SRC_ALPHA,[ah]:i.ONE_MINUS_DST_COLOR,[sh]:i.ONE_MINUS_DST_ALPHA,[lh]:i.CONSTANT_COLOR,[ch]:i.ONE_MINUS_CONSTANT_COLOR,[hh]:i.CONSTANT_ALPHA,[uh]:i.ONE_MINUS_CONSTANT_ALPHA};function E(U,xe,j,ie,Se,we,Xe,Ue,me,Fe){if(U===On){_===!0&&(be(i.BLEND),_=!1);return}if(_===!1&&(oe(i.BLEND),_=!0),U!==jc){if(U!==g||Fe!==S){if((p!==Jn||x!==Jn)&&(i.blendEquation(i.FUNC_ADD),p=Jn,x=Jn),Fe)switch(U){case Di:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case bo:i.blendFunc(i.ONE,i.ONE);break;case Mo:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case So:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case Di:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case bo:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Mo:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case So:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}A=null,M=null,N=null,C=null,P.set(0,0,0),L=0,g=U,S=Fe}return}Se=Se||xe,we=we||j,Xe=Xe||ie,(xe!==p||Se!==x)&&(i.blendEquationSeparate(J[xe],J[Se]),p=xe,x=Se),(j!==A||ie!==M||we!==N||Xe!==C)&&(i.blendFuncSeparate(ae[j],ae[ie],ae[we],ae[Xe]),A=j,M=ie,N=we,C=Xe),(Ue.equals(P)===!1||me!==L)&&(i.blendColor(Ue.r,Ue.g,Ue.b,me),P.copy(Ue),L=me),g=U,S=!1}function re(U,xe){U.side===Mt?be(i.CULL_FACE):oe(i.CULL_FACE);let j=U.side===Bt;xe&&(j=!j),Z(j),U.blending===Di&&U.transparent===!1?E(On):E(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),a.setFunc(U.depthFunc),a.setTest(U.depthTest),a.setMask(U.depthWrite),r.setMask(U.colorWrite);const ie=U.stencilWrite;o.setTest(ie),ie&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Me(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?oe(i.SAMPLE_ALPHA_TO_COVERAGE):be(i.SAMPLE_ALPHA_TO_COVERAGE)}function Z(U){y!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),y=U)}function he(U){U!==qc?(oe(i.CULL_FACE),U!==R&&(U===yo?i.cullFace(i.BACK):U===Yc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):be(i.CULL_FACE),R=U}function te(U){U!==z&&(H&&i.lineWidth(U),z=U)}function Me(U,xe,j){U?(oe(i.POLYGON_OFFSET_FILL),(B!==xe||W!==j)&&(i.polygonOffset(xe,j),B=xe,W=j)):be(i.POLYGON_OFFSET_FILL)}function pe(U){U?oe(i.SCISSOR_TEST):be(i.SCISSOR_TEST)}function w(U){U===void 0&&(U=i.TEXTURE0+q-1),ee!==U&&(i.activeTexture(U),ee=U)}function v(U,xe,j){j===void 0&&(ee===null?j=i.TEXTURE0+q-1:j=ee);let ie=ce[j];ie===void 0&&(ie={type:void 0,texture:void 0},ce[j]=ie),(ie.type!==U||ie.texture!==xe)&&(ee!==j&&(i.activeTexture(j),ee=j),i.bindTexture(U,xe||ye[U]),ie.type=U,ie.texture=xe)}function O(){const U=ce[ee];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function I(){try{i.compressedTexImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ne(){try{i.compressedTexImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function $(){try{i.texSubImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ie(){try{i.texSubImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function _e(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ee(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ae(){try{i.texStorage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function K(){try{i.texStorage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function de(){try{i.texImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Le(){try{i.texImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function He(U){qe.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),qe.copy(U))}function De(U){Y.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),Y.copy(U))}function $e(U,xe){let j=c.get(xe);j===void 0&&(j=new WeakMap,c.set(xe,j));let ie=j.get(U);ie===void 0&&(ie=i.getUniformBlockIndex(xe,U.name),j.set(U,ie))}function Ye(U,xe){const ie=c.get(xe).get(U);l.get(xe)!==ie&&(i.uniformBlockBinding(xe,ie,U.__bindingPointIndex),l.set(xe,ie))}function tt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ee=null,ce={},u={},d=new WeakMap,f=[],m=null,_=!1,g=null,p=null,A=null,M=null,x=null,N=null,C=null,P=new it(0,0,0),L=0,S=!1,y=null,R=null,z=null,B=null,W=null,qe.set(0,0,i.canvas.width,i.canvas.height),Y.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:oe,disable:be,bindFramebuffer:Ce,drawBuffers:ke,useProgram:We,setBlending:E,setMaterial:re,setFlipSided:Z,setCullFace:he,setLineWidth:te,setPolygonOffset:Me,setScissorTest:pe,activeTexture:w,bindTexture:v,unbindTexture:O,compressedTexImage2D:I,compressedTexImage3D:ne,texImage2D:de,texImage3D:Le,updateUBOMapping:$e,uniformBlockBinding:Ye,texStorage2D:Ae,texStorage3D:K,texSubImage2D:$,texSubImage3D:Ie,compressedTexSubImage2D:_e,compressedTexSubImage3D:Ee,scissor:He,viewport:De,reset:tt}}function _l(i,e,t,n){const s=jm(n);switch(t){case ec:return i*e;case nc:return i*e;case ic:return i*e*2;case sc:return i*e/s.components*s.byteLength;case Ja:return i*e/s.components*s.byteLength;case rc:return i*e*2/s.components*s.byteLength;case Qa:return i*e*2/s.components*s.byteLength;case tc:return i*e*3/s.components*s.byteLength;case rn:return i*e*4/s.components*s.byteLength;case eo:return i*e*4/s.components*s.byteLength;case Js:case Qs:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case er:case tr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case pa:case ga:return Math.max(i,16)*Math.max(e,8)/4;case fa:case ma:return Math.max(i,8)*Math.max(e,8)/2;case _a:case va:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case xa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ya:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case ba:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Ma:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Sa:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case wa:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Ea:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Ta:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Aa:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Ra:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Pa:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Ca:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case La:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Da:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Ia:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case nr:case Ua:case Na:return Math.ceil(i/4)*Math.ceil(e/4)*16;case ac:case ka:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Fa:case Oa:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function jm(i){switch(i){case En:case $l:return{byteLength:1,components:1};case us:case Jl:case vs:return{byteLength:2,components:1};case Za:case $a:return{byteLength:2,components:4};case ii:case Ka:case Mn:return{byteLength:4,components:1};case Ql:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Km(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new fe,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(w,v){return f?new OffscreenCanvas(w,v):rr("canvas")}function _(w,v,O){let I=1;const ne=pe(w);if((ne.width>O||ne.height>O)&&(I=O/Math.max(ne.width,ne.height)),I<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){const $=Math.floor(I*ne.width),Ie=Math.floor(I*ne.height);u===void 0&&(u=m($,Ie));const _e=v?m($,Ie):u;return _e.width=$,_e.height=Ie,_e.getContext("2d").drawImage(w,0,0,$,Ie),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ne.width+"x"+ne.height+") to ("+$+"x"+Ie+")."),_e}else return"data"in w&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ne.width+"x"+ne.height+")."),w;return w}function g(w){return w.generateMipmaps}function p(w){i.generateMipmap(w)}function A(w){return w.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?i.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(w,v,O,I,ne=!1){if(w!==null){if(i[w]!==void 0)return i[w];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let $=v;if(v===i.RED&&(O===i.FLOAT&&($=i.R32F),O===i.HALF_FLOAT&&($=i.R16F),O===i.UNSIGNED_BYTE&&($=i.R8)),v===i.RED_INTEGER&&(O===i.UNSIGNED_BYTE&&($=i.R8UI),O===i.UNSIGNED_SHORT&&($=i.R16UI),O===i.UNSIGNED_INT&&($=i.R32UI),O===i.BYTE&&($=i.R8I),O===i.SHORT&&($=i.R16I),O===i.INT&&($=i.R32I)),v===i.RG&&(O===i.FLOAT&&($=i.RG32F),O===i.HALF_FLOAT&&($=i.RG16F),O===i.UNSIGNED_BYTE&&($=i.RG8)),v===i.RG_INTEGER&&(O===i.UNSIGNED_BYTE&&($=i.RG8UI),O===i.UNSIGNED_SHORT&&($=i.RG16UI),O===i.UNSIGNED_INT&&($=i.RG32UI),O===i.BYTE&&($=i.RG8I),O===i.SHORT&&($=i.RG16I),O===i.INT&&($=i.RG32I)),v===i.RGB_INTEGER&&(O===i.UNSIGNED_BYTE&&($=i.RGB8UI),O===i.UNSIGNED_SHORT&&($=i.RGB16UI),O===i.UNSIGNED_INT&&($=i.RGB32UI),O===i.BYTE&&($=i.RGB8I),O===i.SHORT&&($=i.RGB16I),O===i.INT&&($=i.RGB32I)),v===i.RGBA_INTEGER&&(O===i.UNSIGNED_BYTE&&($=i.RGBA8UI),O===i.UNSIGNED_SHORT&&($=i.RGBA16UI),O===i.UNSIGNED_INT&&($=i.RGBA32UI),O===i.BYTE&&($=i.RGBA8I),O===i.SHORT&&($=i.RGBA16I),O===i.INT&&($=i.RGBA32I)),v===i.RGB&&O===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),v===i.RGBA){const Ie=ne?ur:st.getTransfer(I);O===i.FLOAT&&($=i.RGBA32F),O===i.HALF_FLOAT&&($=i.RGBA16F),O===i.UNSIGNED_BYTE&&($=Ie===ht?i.SRGB8_ALPHA8:i.RGBA8),O===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),O===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function x(w,v){let O;return w?v===null||v===ii||v===Bi?O=i.DEPTH24_STENCIL8:v===Mn?O=i.DEPTH32F_STENCIL8:v===us&&(O=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===ii||v===Bi?O=i.DEPTH_COMPONENT24:v===Mn?O=i.DEPTH_COMPONENT32F:v===us&&(O=i.DEPTH_COMPONENT16),O}function N(w,v){return g(w)===!0||w.isFramebufferTexture&&w.minFilter!==an&&w.minFilter!==dn?Math.log2(Math.max(v.width,v.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?v.mipmaps.length:1}function C(w){const v=w.target;v.removeEventListener("dispose",C),L(v),v.isVideoTexture&&h.delete(v)}function P(w){const v=w.target;v.removeEventListener("dispose",P),y(v)}function L(w){const v=n.get(w);if(v.__webglInit===void 0)return;const O=w.source,I=d.get(O);if(I){const ne=I[v.__cacheKey];ne.usedTimes--,ne.usedTimes===0&&S(w),Object.keys(I).length===0&&d.delete(O)}n.remove(w)}function S(w){const v=n.get(w);i.deleteTexture(v.__webglTexture);const O=w.source,I=d.get(O);delete I[v.__cacheKey],a.memory.textures--}function y(w){const v=n.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),n.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let I=0;I<6;I++){if(Array.isArray(v.__webglFramebuffer[I]))for(let ne=0;ne<v.__webglFramebuffer[I].length;ne++)i.deleteFramebuffer(v.__webglFramebuffer[I][ne]);else i.deleteFramebuffer(v.__webglFramebuffer[I]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[I])}else{if(Array.isArray(v.__webglFramebuffer))for(let I=0;I<v.__webglFramebuffer.length;I++)i.deleteFramebuffer(v.__webglFramebuffer[I]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let I=0;I<v.__webglColorRenderbuffer.length;I++)v.__webglColorRenderbuffer[I]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[I]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}const O=w.textures;for(let I=0,ne=O.length;I<ne;I++){const $=n.get(O[I]);$.__webglTexture&&(i.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(O[I])}n.remove(w)}let R=0;function z(){R=0}function B(){const w=R;return w>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+s.maxTextures),R+=1,w}function W(w){const v=[];return v.push(w.wrapS),v.push(w.wrapT),v.push(w.wrapR||0),v.push(w.magFilter),v.push(w.minFilter),v.push(w.anisotropy),v.push(w.internalFormat),v.push(w.format),v.push(w.type),v.push(w.generateMipmaps),v.push(w.premultiplyAlpha),v.push(w.flipY),v.push(w.unpackAlignment),v.push(w.colorSpace),v.join()}function q(w,v){const O=n.get(w);if(w.isVideoTexture&&te(w),w.isRenderTargetTexture===!1&&w.version>0&&O.__version!==w.version){const I=w.image;if(I===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(I.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(O,w,v);return}}t.bindTexture(i.TEXTURE_2D,O.__webglTexture,i.TEXTURE0+v)}function H(w,v){const O=n.get(w);if(w.version>0&&O.__version!==w.version){Y(O,w,v);return}t.bindTexture(i.TEXTURE_2D_ARRAY,O.__webglTexture,i.TEXTURE0+v)}function Q(w,v){const O=n.get(w);if(w.version>0&&O.__version!==w.version){Y(O,w,v);return}t.bindTexture(i.TEXTURE_3D,O.__webglTexture,i.TEXTURE0+v)}function G(w,v){const O=n.get(w);if(w.version>0&&O.__version!==w.version){le(O,w,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+v)}const ee={[Yt]:i.REPEAT,[ti]:i.CLAMP_TO_EDGE,[da]:i.MIRRORED_REPEAT},ce={[an]:i.NEAREST,[yh]:i.NEAREST_MIPMAP_NEAREST,[Ss]:i.NEAREST_MIPMAP_LINEAR,[dn]:i.LINEAR,[vr]:i.LINEAR_MIPMAP_NEAREST,[ni]:i.LINEAR_MIPMAP_LINEAR},ue={[wh]:i.NEVER,[Ch]:i.ALWAYS,[Eh]:i.LESS,[lc]:i.LEQUAL,[Th]:i.EQUAL,[Ph]:i.GEQUAL,[Ah]:i.GREATER,[Rh]:i.NOTEQUAL};function Ne(w,v){if(v.type===Mn&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===dn||v.magFilter===vr||v.magFilter===Ss||v.magFilter===ni||v.minFilter===dn||v.minFilter===vr||v.minFilter===Ss||v.minFilter===ni)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(w,i.TEXTURE_WRAP_S,ee[v.wrapS]),i.texParameteri(w,i.TEXTURE_WRAP_T,ee[v.wrapT]),(w===i.TEXTURE_3D||w===i.TEXTURE_2D_ARRAY)&&i.texParameteri(w,i.TEXTURE_WRAP_R,ee[v.wrapR]),i.texParameteri(w,i.TEXTURE_MAG_FILTER,ce[v.magFilter]),i.texParameteri(w,i.TEXTURE_MIN_FILTER,ce[v.minFilter]),v.compareFunction&&(i.texParameteri(w,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(w,i.TEXTURE_COMPARE_FUNC,ue[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===an||v.minFilter!==Ss&&v.minFilter!==ni||v.type===Mn&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){const O=e.get("EXT_texture_filter_anisotropic");i.texParameterf(w,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function qe(w,v){let O=!1;w.__webglInit===void 0&&(w.__webglInit=!0,v.addEventListener("dispose",C));const I=v.source;let ne=d.get(I);ne===void 0&&(ne={},d.set(I,ne));const $=W(v);if($!==w.__cacheKey){ne[$]===void 0&&(ne[$]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,O=!0),ne[$].usedTimes++;const Ie=ne[w.__cacheKey];Ie!==void 0&&(ne[w.__cacheKey].usedTimes--,Ie.usedTimes===0&&S(v)),w.__cacheKey=$,w.__webglTexture=ne[$].texture}return O}function Y(w,v,O){let I=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(I=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(I=i.TEXTURE_3D);const ne=qe(w,v),$=v.source;t.bindTexture(I,w.__webglTexture,i.TEXTURE0+O);const Ie=n.get($);if($.version!==Ie.__version||ne===!0){t.activeTexture(i.TEXTURE0+O);const _e=st.getPrimaries(st.workingColorSpace),Ee=v.colorSpace===Fn?null:st.getPrimaries(v.colorSpace),Ae=v.colorSpace===Fn||_e===Ee?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ae);let K=_(v.image,!1,s.maxTextureSize);K=Me(v,K);const de=r.convert(v.format,v.colorSpace),Le=r.convert(v.type);let He=M(v.internalFormat,de,Le,v.colorSpace,v.isVideoTexture);Ne(I,v);let De;const $e=v.mipmaps,Ye=v.isVideoTexture!==!0,tt=Ie.__version===void 0||ne===!0,U=$.dataReady,xe=N(v,K);if(v.isDepthTexture)He=x(v.format===zi,v.type),tt&&(Ye?t.texStorage2D(i.TEXTURE_2D,1,He,K.width,K.height):t.texImage2D(i.TEXTURE_2D,0,He,K.width,K.height,0,de,Le,null));else if(v.isDataTexture)if($e.length>0){Ye&&tt&&t.texStorage2D(i.TEXTURE_2D,xe,He,$e[0].width,$e[0].height);for(let j=0,ie=$e.length;j<ie;j++)De=$e[j],Ye?U&&t.texSubImage2D(i.TEXTURE_2D,j,0,0,De.width,De.height,de,Le,De.data):t.texImage2D(i.TEXTURE_2D,j,He,De.width,De.height,0,de,Le,De.data);v.generateMipmaps=!1}else Ye?(tt&&t.texStorage2D(i.TEXTURE_2D,xe,He,K.width,K.height),U&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,K.width,K.height,de,Le,K.data)):t.texImage2D(i.TEXTURE_2D,0,He,K.width,K.height,0,de,Le,K.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){Ye&&tt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,xe,He,$e[0].width,$e[0].height,K.depth);for(let j=0,ie=$e.length;j<ie;j++)if(De=$e[j],v.format!==rn)if(de!==null)if(Ye){if(U)if(v.layerUpdates.size>0){const Se=_l(De.width,De.height,v.format,v.type);for(const we of v.layerUpdates){const Xe=De.data.subarray(we*Se/De.data.BYTES_PER_ELEMENT,(we+1)*Se/De.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,j,0,0,we,De.width,De.height,1,de,Xe)}v.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,j,0,0,0,De.width,De.height,K.depth,de,De.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,j,He,De.width,De.height,K.depth,0,De.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ye?U&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,j,0,0,0,De.width,De.height,K.depth,de,Le,De.data):t.texImage3D(i.TEXTURE_2D_ARRAY,j,He,De.width,De.height,K.depth,0,de,Le,De.data)}else{Ye&&tt&&t.texStorage2D(i.TEXTURE_2D,xe,He,$e[0].width,$e[0].height);for(let j=0,ie=$e.length;j<ie;j++)De=$e[j],v.format!==rn?de!==null?Ye?U&&t.compressedTexSubImage2D(i.TEXTURE_2D,j,0,0,De.width,De.height,de,De.data):t.compressedTexImage2D(i.TEXTURE_2D,j,He,De.width,De.height,0,De.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ye?U&&t.texSubImage2D(i.TEXTURE_2D,j,0,0,De.width,De.height,de,Le,De.data):t.texImage2D(i.TEXTURE_2D,j,He,De.width,De.height,0,de,Le,De.data)}else if(v.isDataArrayTexture)if(Ye){if(tt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,xe,He,K.width,K.height,K.depth),U)if(v.layerUpdates.size>0){const j=_l(K.width,K.height,v.format,v.type);for(const ie of v.layerUpdates){const Se=K.data.subarray(ie*j/K.data.BYTES_PER_ELEMENT,(ie+1)*j/K.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ie,K.width,K.height,1,de,Le,Se)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,de,Le,K.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,He,K.width,K.height,K.depth,0,de,Le,K.data);else if(v.isData3DTexture)Ye?(tt&&t.texStorage3D(i.TEXTURE_3D,xe,He,K.width,K.height,K.depth),U&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,de,Le,K.data)):t.texImage3D(i.TEXTURE_3D,0,He,K.width,K.height,K.depth,0,de,Le,K.data);else if(v.isFramebufferTexture){if(tt)if(Ye)t.texStorage2D(i.TEXTURE_2D,xe,He,K.width,K.height);else{let j=K.width,ie=K.height;for(let Se=0;Se<xe;Se++)t.texImage2D(i.TEXTURE_2D,Se,He,j,ie,0,de,Le,null),j>>=1,ie>>=1}}else if($e.length>0){if(Ye&&tt){const j=pe($e[0]);t.texStorage2D(i.TEXTURE_2D,xe,He,j.width,j.height)}for(let j=0,ie=$e.length;j<ie;j++)De=$e[j],Ye?U&&t.texSubImage2D(i.TEXTURE_2D,j,0,0,de,Le,De):t.texImage2D(i.TEXTURE_2D,j,He,de,Le,De);v.generateMipmaps=!1}else if(Ye){if(tt){const j=pe(K);t.texStorage2D(i.TEXTURE_2D,xe,He,j.width,j.height)}U&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,de,Le,K)}else t.texImage2D(i.TEXTURE_2D,0,He,de,Le,K);g(v)&&p(I),Ie.__version=$.version,v.onUpdate&&v.onUpdate(v)}w.__version=v.version}function le(w,v,O){if(v.image.length!==6)return;const I=qe(w,v),ne=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,w.__webglTexture,i.TEXTURE0+O);const $=n.get(ne);if(ne.version!==$.__version||I===!0){t.activeTexture(i.TEXTURE0+O);const Ie=st.getPrimaries(st.workingColorSpace),_e=v.colorSpace===Fn?null:st.getPrimaries(v.colorSpace),Ee=v.colorSpace===Fn||Ie===_e?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ee);const Ae=v.isCompressedTexture||v.image[0].isCompressedTexture,K=v.image[0]&&v.image[0].isDataTexture,de=[];for(let ie=0;ie<6;ie++)!Ae&&!K?de[ie]=_(v.image[ie],!0,s.maxCubemapSize):de[ie]=K?v.image[ie].image:v.image[ie],de[ie]=Me(v,de[ie]);const Le=de[0],He=r.convert(v.format,v.colorSpace),De=r.convert(v.type),$e=M(v.internalFormat,He,De,v.colorSpace),Ye=v.isVideoTexture!==!0,tt=$.__version===void 0||I===!0,U=ne.dataReady;let xe=N(v,Le);Ne(i.TEXTURE_CUBE_MAP,v);let j;if(Ae){Ye&&tt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,xe,$e,Le.width,Le.height);for(let ie=0;ie<6;ie++){j=de[ie].mipmaps;for(let Se=0;Se<j.length;Se++){const we=j[Se];v.format!==rn?He!==null?Ye?U&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Se,0,0,we.width,we.height,He,we.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Se,$e,we.width,we.height,0,we.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ye?U&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Se,0,0,we.width,we.height,He,De,we.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Se,$e,we.width,we.height,0,He,De,we.data)}}}else{if(j=v.mipmaps,Ye&&tt){j.length>0&&xe++;const ie=pe(de[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,xe,$e,ie.width,ie.height)}for(let ie=0;ie<6;ie++)if(K){Ye?U&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,0,0,de[ie].width,de[ie].height,He,De,de[ie].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,$e,de[ie].width,de[ie].height,0,He,De,de[ie].data);for(let Se=0;Se<j.length;Se++){const Xe=j[Se].image[ie].image;Ye?U&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Se+1,0,0,Xe.width,Xe.height,He,De,Xe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Se+1,$e,Xe.width,Xe.height,0,He,De,Xe.data)}}else{Ye?U&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,0,0,He,De,de[ie]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,$e,He,De,de[ie]);for(let Se=0;Se<j.length;Se++){const we=j[Se];Ye?U&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Se+1,0,0,He,De,we.image[ie]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,Se+1,$e,He,De,we.image[ie])}}}g(v)&&p(i.TEXTURE_CUBE_MAP),$.__version=ne.version,v.onUpdate&&v.onUpdate(v)}w.__version=v.version}function ye(w,v,O,I,ne,$){const Ie=r.convert(O.format,O.colorSpace),_e=r.convert(O.type),Ee=M(O.internalFormat,Ie,_e,O.colorSpace),Ae=n.get(v),K=n.get(O);if(K.__renderTarget=v,!Ae.__hasExternalTextures){const de=Math.max(1,v.width>>$),Le=Math.max(1,v.height>>$);ne===i.TEXTURE_3D||ne===i.TEXTURE_2D_ARRAY?t.texImage3D(ne,$,Ee,de,Le,v.depth,0,Ie,_e,null):t.texImage2D(ne,$,Ee,de,Le,0,Ie,_e,null)}t.bindFramebuffer(i.FRAMEBUFFER,w),he(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,I,ne,K.__webglTexture,0,Z(v)):(ne===i.TEXTURE_2D||ne>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ne<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,I,ne,K.__webglTexture,$),t.bindFramebuffer(i.FRAMEBUFFER,null)}function oe(w,v,O){if(i.bindRenderbuffer(i.RENDERBUFFER,w),v.depthBuffer){const I=v.depthTexture,ne=I&&I.isDepthTexture?I.type:null,$=x(v.stencilBuffer,ne),Ie=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_e=Z(v);he(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_e,$,v.width,v.height):O?i.renderbufferStorageMultisample(i.RENDERBUFFER,_e,$,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,$,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ie,i.RENDERBUFFER,w)}else{const I=v.textures;for(let ne=0;ne<I.length;ne++){const $=I[ne],Ie=r.convert($.format,$.colorSpace),_e=r.convert($.type),Ee=M($.internalFormat,Ie,_e,$.colorSpace),Ae=Z(v);O&&he(v)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ae,Ee,v.width,v.height):he(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ae,Ee,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,Ee,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function be(w,v){if(v&&v.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,w),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const I=n.get(v.depthTexture);I.__renderTarget=v,(!I.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),q(v.depthTexture,0);const ne=I.__webglTexture,$=Z(v);if(v.depthTexture.format===Ii)he(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ne,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ne,0);else if(v.depthTexture.format===zi)he(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ne,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ne,0);else throw new Error("Unknown depthTexture format")}function Ce(w){const v=n.get(w),O=w.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==w.depthTexture){const I=w.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),I){const ne=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,I.removeEventListener("dispose",ne)};I.addEventListener("dispose",ne),v.__depthDisposeCallback=ne}v.__boundDepthTexture=I}if(w.depthTexture&&!v.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");be(v.__webglFramebuffer,w)}else if(O){v.__webglDepthbuffer=[];for(let I=0;I<6;I++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[I]),v.__webglDepthbuffer[I]===void 0)v.__webglDepthbuffer[I]=i.createRenderbuffer(),oe(v.__webglDepthbuffer[I],w,!1);else{const ne=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=v.__webglDepthbuffer[I];i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,$)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),oe(v.__webglDepthbuffer,w,!1);else{const I=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ne=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ne),i.framebufferRenderbuffer(i.FRAMEBUFFER,I,i.RENDERBUFFER,ne)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function ke(w,v,O){const I=n.get(w);v!==void 0&&ye(I.__webglFramebuffer,w,w.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),O!==void 0&&Ce(w)}function We(w){const v=w.texture,O=n.get(w),I=n.get(v);w.addEventListener("dispose",P);const ne=w.textures,$=w.isWebGLCubeRenderTarget===!0,Ie=ne.length>1;if(Ie||(I.__webglTexture===void 0&&(I.__webglTexture=i.createTexture()),I.__version=v.version,a.memory.textures++),$){O.__webglFramebuffer=[];for(let _e=0;_e<6;_e++)if(v.mipmaps&&v.mipmaps.length>0){O.__webglFramebuffer[_e]=[];for(let Ee=0;Ee<v.mipmaps.length;Ee++)O.__webglFramebuffer[_e][Ee]=i.createFramebuffer()}else O.__webglFramebuffer[_e]=i.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){O.__webglFramebuffer=[];for(let _e=0;_e<v.mipmaps.length;_e++)O.__webglFramebuffer[_e]=i.createFramebuffer()}else O.__webglFramebuffer=i.createFramebuffer();if(Ie)for(let _e=0,Ee=ne.length;_e<Ee;_e++){const Ae=n.get(ne[_e]);Ae.__webglTexture===void 0&&(Ae.__webglTexture=i.createTexture(),a.memory.textures++)}if(w.samples>0&&he(w)===!1){O.__webglMultisampledFramebuffer=i.createFramebuffer(),O.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let _e=0;_e<ne.length;_e++){const Ee=ne[_e];O.__webglColorRenderbuffer[_e]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,O.__webglColorRenderbuffer[_e]);const Ae=r.convert(Ee.format,Ee.colorSpace),K=r.convert(Ee.type),de=M(Ee.internalFormat,Ae,K,Ee.colorSpace,w.isXRRenderTarget===!0),Le=Z(w);i.renderbufferStorageMultisample(i.RENDERBUFFER,Le,de,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_e,i.RENDERBUFFER,O.__webglColorRenderbuffer[_e])}i.bindRenderbuffer(i.RENDERBUFFER,null),w.depthBuffer&&(O.__webglDepthRenderbuffer=i.createRenderbuffer(),oe(O.__webglDepthRenderbuffer,w,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if($){t.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture),Ne(i.TEXTURE_CUBE_MAP,v);for(let _e=0;_e<6;_e++)if(v.mipmaps&&v.mipmaps.length>0)for(let Ee=0;Ee<v.mipmaps.length;Ee++)ye(O.__webglFramebuffer[_e][Ee],w,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ee);else ye(O.__webglFramebuffer[_e],w,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0);g(v)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ie){for(let _e=0,Ee=ne.length;_e<Ee;_e++){const Ae=ne[_e],K=n.get(Ae);t.bindTexture(i.TEXTURE_2D,K.__webglTexture),Ne(i.TEXTURE_2D,Ae),ye(O.__webglFramebuffer,w,Ae,i.COLOR_ATTACHMENT0+_e,i.TEXTURE_2D,0),g(Ae)&&p(i.TEXTURE_2D)}t.unbindTexture()}else{let _e=i.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(_e=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(_e,I.__webglTexture),Ne(_e,v),v.mipmaps&&v.mipmaps.length>0)for(let Ee=0;Ee<v.mipmaps.length;Ee++)ye(O.__webglFramebuffer[Ee],w,v,i.COLOR_ATTACHMENT0,_e,Ee);else ye(O.__webglFramebuffer,w,v,i.COLOR_ATTACHMENT0,_e,0);g(v)&&p(_e),t.unbindTexture()}w.depthBuffer&&Ce(w)}function J(w){const v=w.textures;for(let O=0,I=v.length;O<I;O++){const ne=v[O];if(g(ne)){const $=A(w),Ie=n.get(ne).__webglTexture;t.bindTexture($,Ie),p($),t.unbindTexture()}}}const ae=[],E=[];function re(w){if(w.samples>0){if(he(w)===!1){const v=w.textures,O=w.width,I=w.height;let ne=i.COLOR_BUFFER_BIT;const $=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ie=n.get(w),_e=v.length>1;if(_e)for(let Ee=0;Ee<v.length;Ee++)t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglFramebuffer);for(let Ee=0;Ee<v.length;Ee++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(ne|=i.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(ne|=i.STENCIL_BUFFER_BIT)),_e){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ie.__webglColorRenderbuffer[Ee]);const Ae=n.get(v[Ee]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ae,0)}i.blitFramebuffer(0,0,O,I,0,0,O,I,ne,i.NEAREST),l===!0&&(ae.length=0,E.length=0,ae.push(i.COLOR_ATTACHMENT0+Ee),w.depthBuffer&&w.resolveDepthBuffer===!1&&(ae.push($),E.push($),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,E)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ae))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),_e)for(let Ee=0;Ee<v.length;Ee++){t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.RENDERBUFFER,Ie.__webglColorRenderbuffer[Ee]);const Ae=n.get(v[Ee]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.TEXTURE_2D,Ae,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&l){const v=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function Z(w){return Math.min(s.maxSamples,w.samples)}function he(w){const v=n.get(w);return w.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function te(w){const v=a.render.frame;h.get(w)!==v&&(h.set(w,v),w.update())}function Me(w,v){const O=w.colorSpace,I=w.format,ne=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||O!==Hi&&O!==Fn&&(st.getTransfer(O)===ht?(I!==rn||ne!==En)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),v}function pe(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(c.width=w.naturalWidth||w.width,c.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(c.width=w.displayWidth,c.height=w.displayHeight):(c.width=w.width,c.height=w.height),c}this.allocateTextureUnit=B,this.resetTextureUnits=z,this.setTexture2D=q,this.setTexture2DArray=H,this.setTexture3D=Q,this.setTextureCube=G,this.rebindTextures=ke,this.setupRenderTarget=We,this.updateRenderTargetMipmap=J,this.updateMultisampleRenderTarget=re,this.setupDepthRenderbuffer=Ce,this.setupFrameBufferTexture=ye,this.useMultisampledRTT=he}function Zm(i,e){function t(n,s=Fn){let r;const a=st.getTransfer(s);if(n===En)return i.UNSIGNED_BYTE;if(n===Za)return i.UNSIGNED_SHORT_4_4_4_4;if(n===$a)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Ql)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===$l)return i.BYTE;if(n===Jl)return i.SHORT;if(n===us)return i.UNSIGNED_SHORT;if(n===Ka)return i.INT;if(n===ii)return i.UNSIGNED_INT;if(n===Mn)return i.FLOAT;if(n===vs)return i.HALF_FLOAT;if(n===ec)return i.ALPHA;if(n===tc)return i.RGB;if(n===rn)return i.RGBA;if(n===nc)return i.LUMINANCE;if(n===ic)return i.LUMINANCE_ALPHA;if(n===Ii)return i.DEPTH_COMPONENT;if(n===zi)return i.DEPTH_STENCIL;if(n===sc)return i.RED;if(n===Ja)return i.RED_INTEGER;if(n===rc)return i.RG;if(n===Qa)return i.RG_INTEGER;if(n===eo)return i.RGBA_INTEGER;if(n===Js||n===Qs||n===er||n===tr)if(a===ht)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Js)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Qs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===er)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===tr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Js)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Qs)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===er)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===tr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===fa||n===pa||n===ma||n===ga)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===fa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===pa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ma)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ga)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===_a||n===va||n===xa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===_a||n===va)return a===ht?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===xa)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ya||n===ba||n===Ma||n===Sa||n===wa||n===Ea||n===Ta||n===Aa||n===Ra||n===Pa||n===Ca||n===La||n===Da||n===Ia)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ya)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ba)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ma)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Sa)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===wa)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ea)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ta)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Aa)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ra)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Pa)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ca)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===La)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Da)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ia)return a===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===nr||n===Ua||n===Na)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===nr)return a===ht?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ua)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Na)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ac||n===ka||n===Fa||n===Oa)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===nr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ka)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Fa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Oa)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Bi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}class $m extends qt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class Ve extends wt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Jm={type:"move"};class Xr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ve,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ve,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new T,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new T),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ve,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new T,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new T),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const _ of e.hand.values()){const g=t.getJointPose(_,n),p=this._getHandJoint(c,_);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Jm)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Ve;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const Qm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,eg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class tg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const s=new zt,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Hn({vertexShader:Qm,fragmentShader:eg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new D(new Tn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ng extends oi{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,m=null;const _=new tg,g=t.getContextAttributes();let p=null,A=null;const M=[],x=[],N=new fe;let C=null;const P=new qt;P.viewport=new dt;const L=new qt;L.viewport=new dt;const S=[P,L],y=new $m;let R=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let le=M[Y];return le===void 0&&(le=new Xr,M[Y]=le),le.getTargetRaySpace()},this.getControllerGrip=function(Y){let le=M[Y];return le===void 0&&(le=new Xr,M[Y]=le),le.getGripSpace()},this.getHand=function(Y){let le=M[Y];return le===void 0&&(le=new Xr,M[Y]=le),le.getHandSpace()};function B(Y){const le=x.indexOf(Y.inputSource);if(le===-1)return;const ye=M[le];ye!==void 0&&(ye.update(Y.inputSource,Y.frame,c||a),ye.dispatchEvent({type:Y.type,data:Y.inputSource}))}function W(){s.removeEventListener("select",B),s.removeEventListener("selectstart",B),s.removeEventListener("selectend",B),s.removeEventListener("squeeze",B),s.removeEventListener("squeezestart",B),s.removeEventListener("squeezeend",B),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",q);for(let Y=0;Y<M.length;Y++){const le=x[Y];le!==null&&(x[Y]=null,M[Y].disconnect(le))}R=null,z=null,_.reset(),e.setRenderTarget(p),f=null,d=null,u=null,s=null,A=null,qe.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(N.width,N.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",B),s.addEventListener("selectstart",B),s.addEventListener("selectend",B),s.addEventListener("squeeze",B),s.addEventListener("squeezestart",B),s.addEventListener("squeezeend",B),s.addEventListener("end",W),s.addEventListener("inputsourceschange",q),g.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(N),s.renderState.layers===void 0){const le={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,le),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),A=new si(f.framebufferWidth,f.framebufferHeight,{format:rn,type:En,colorSpace:e.outputColorSpace,stencilBuffer:g.stencil})}else{let le=null,ye=null,oe=null;g.depth&&(oe=g.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,le=g.stencil?zi:Ii,ye=g.stencil?Bi:ii);const be={colorFormat:t.RGBA8,depthFormat:oe,scaleFactor:r};u=new XRWebGLBinding(s,t),d=u.createProjectionLayer(be),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),A=new si(d.textureWidth,d.textureHeight,{format:rn,type:En,depthTexture:new yc(d.textureWidth,d.textureHeight,ye,void 0,void 0,void 0,void 0,void 0,void 0,le),stencilBuffer:g.stencil,colorSpace:e.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}A.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),qe.setContext(s),qe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function q(Y){for(let le=0;le<Y.removed.length;le++){const ye=Y.removed[le],oe=x.indexOf(ye);oe>=0&&(x[oe]=null,M[oe].disconnect(ye))}for(let le=0;le<Y.added.length;le++){const ye=Y.added[le];let oe=x.indexOf(ye);if(oe===-1){for(let Ce=0;Ce<M.length;Ce++)if(Ce>=x.length){x.push(ye),oe=Ce;break}else if(x[Ce]===null){x[Ce]=ye,oe=Ce;break}if(oe===-1)break}const be=M[oe];be&&be.connect(ye)}}const H=new T,Q=new T;function G(Y,le,ye){H.setFromMatrixPosition(le.matrixWorld),Q.setFromMatrixPosition(ye.matrixWorld);const oe=H.distanceTo(Q),be=le.projectionMatrix.elements,Ce=ye.projectionMatrix.elements,ke=be[14]/(be[10]-1),We=be[14]/(be[10]+1),J=(be[9]+1)/be[5],ae=(be[9]-1)/be[5],E=(be[8]-1)/be[0],re=(Ce[8]+1)/Ce[0],Z=ke*E,he=ke*re,te=oe/(-E+re),Me=te*-E;if(le.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(Me),Y.translateZ(te),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),be[10]===-1)Y.projectionMatrix.copy(le.projectionMatrix),Y.projectionMatrixInverse.copy(le.projectionMatrixInverse);else{const pe=ke+te,w=We+te,v=Z-Me,O=he+(oe-Me),I=J*We/w*pe,ne=ae*We/w*pe;Y.projectionMatrix.makePerspective(v,O,I,ne,pe,w),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function ee(Y,le){le===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(le.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let le=Y.near,ye=Y.far;_.texture!==null&&(_.depthNear>0&&(le=_.depthNear),_.depthFar>0&&(ye=_.depthFar)),y.near=L.near=P.near=le,y.far=L.far=P.far=ye,(R!==y.near||z!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),R=y.near,z=y.far),P.layers.mask=Y.layers.mask|2,L.layers.mask=Y.layers.mask|4,y.layers.mask=P.layers.mask|L.layers.mask;const oe=Y.parent,be=y.cameras;ee(y,oe);for(let Ce=0;Ce<be.length;Ce++)ee(be[Ce],oe);be.length===2?G(y,P,L):y.projectionMatrix.copy(P.projectionMatrix),ce(Y,y,oe)};function ce(Y,le,ye){ye===null?Y.matrix.copy(le.matrixWorld):(Y.matrix.copy(ye.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(le.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(le.projectionMatrix),Y.projectionMatrixInverse.copy(le.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=ds*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(y)};let ue=null;function Ne(Y,le){if(h=le.getViewerPose(c||a),m=le,h!==null){const ye=h.views;f!==null&&(e.setRenderTargetFramebuffer(A,f.framebuffer),e.setRenderTarget(A));let oe=!1;ye.length!==y.cameras.length&&(y.cameras.length=0,oe=!0);for(let Ce=0;Ce<ye.length;Ce++){const ke=ye[Ce];let We=null;if(f!==null)We=f.getViewport(ke);else{const ae=u.getViewSubImage(d,ke);We=ae.viewport,Ce===0&&(e.setRenderTargetTextures(A,ae.colorTexture,d.ignoreDepthValues?void 0:ae.depthStencilTexture),e.setRenderTarget(A))}let J=S[Ce];J===void 0&&(J=new qt,J.layers.enable(Ce),J.viewport=new dt,S[Ce]=J),J.matrix.fromArray(ke.transform.matrix),J.matrix.decompose(J.position,J.quaternion,J.scale),J.projectionMatrix.fromArray(ke.projectionMatrix),J.projectionMatrixInverse.copy(J.projectionMatrix).invert(),J.viewport.set(We.x,We.y,We.width,We.height),Ce===0&&(y.matrix.copy(J.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),oe===!0&&y.cameras.push(J)}const be=s.enabledFeatures;if(be&&be.includes("depth-sensing")){const Ce=u.getDepthInformation(ye[0]);Ce&&Ce.isValid&&Ce.texture&&_.init(e,Ce,s.renderState)}}for(let ye=0;ye<M.length;ye++){const oe=x[ye],be=M[ye];oe!==null&&be!==void 0&&be.update(oe,le,c||a)}ue&&ue(Y,le),le.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:le}),m=null}const qe=new vc;qe.setAnimationLoop(Ne),this.setAnimationLoop=function(Y){ue=Y},this.dispose=function(){}}}const Kn=new fn,ig=new ft;function sg(i,e){function t(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,mc(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,A,M,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(g,p):p.isMeshToonMaterial?(r(g,p),u(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p)):p.isMeshStandardMaterial?(r(g,p),d(g,p),p.isMeshPhysicalMaterial&&f(g,p,x)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),_(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,A,M):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,t(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Bt&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,t(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Bt&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,t(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,t(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);const A=e.get(p),M=A.envMap,x=A.envMapRotation;M&&(g.envMap.value=M,Kn.copy(x),Kn.x*=-1,Kn.y*=-1,Kn.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(Kn.y*=-1,Kn.z*=-1),g.envMapRotation.value.setFromMatrix4(ig.makeRotationFromEuler(Kn)),g.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,A,M){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*A,g.scale.value=M*.5,p.map&&(g.map.value=p.map,t(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,t(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,t(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function d(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,A){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Bt&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=A.texture,g.transmissionSamplerSize.value.set(A.width,A.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function _(g,p){const A=e.get(p).light;g.referencePosition.value.setFromMatrixPosition(A.matrixWorld),g.nearDistance.value=A.shadow.camera.near,g.farDistance.value=A.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function rg(i,e,t,n){let s={},r={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(A,M){const x=M.program;n.uniformBlockBinding(A,x)}function c(A,M){let x=s[A.id];x===void 0&&(m(A),x=h(A),s[A.id]=x,A.addEventListener("dispose",g));const N=M.program;n.updateUBOMapping(A,N);const C=e.render.frame;r[A.id]!==C&&(d(A),r[A.id]=C)}function h(A){const M=u();A.__bindingPointIndex=M;const x=i.createBuffer(),N=A.__size,C=A.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,N,C),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,x),x}function u(){for(let A=0;A<o;A++)if(a.indexOf(A)===-1)return a.push(A),A;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(A){const M=s[A.id],x=A.uniforms,N=A.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let C=0,P=x.length;C<P;C++){const L=Array.isArray(x[C])?x[C]:[x[C]];for(let S=0,y=L.length;S<y;S++){const R=L[S];if(f(R,C,S,N)===!0){const z=R.__offset,B=Array.isArray(R.value)?R.value:[R.value];let W=0;for(let q=0;q<B.length;q++){const H=B[q],Q=_(H);typeof H=="number"||typeof H=="boolean"?(R.__data[0]=H,i.bufferSubData(i.UNIFORM_BUFFER,z+W,R.__data)):H.isMatrix3?(R.__data[0]=H.elements[0],R.__data[1]=H.elements[1],R.__data[2]=H.elements[2],R.__data[3]=0,R.__data[4]=H.elements[3],R.__data[5]=H.elements[4],R.__data[6]=H.elements[5],R.__data[7]=0,R.__data[8]=H.elements[6],R.__data[9]=H.elements[7],R.__data[10]=H.elements[8],R.__data[11]=0):(H.toArray(R.__data,W),W+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,z,R.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(A,M,x,N){const C=A.value,P=M+"_"+x;if(N[P]===void 0)return typeof C=="number"||typeof C=="boolean"?N[P]=C:N[P]=C.clone(),!0;{const L=N[P];if(typeof C=="number"||typeof C=="boolean"){if(L!==C)return N[P]=C,!0}else if(L.equals(C)===!1)return L.copy(C),!0}return!1}function m(A){const M=A.uniforms;let x=0;const N=16;for(let P=0,L=M.length;P<L;P++){const S=Array.isArray(M[P])?M[P]:[M[P]];for(let y=0,R=S.length;y<R;y++){const z=S[y],B=Array.isArray(z.value)?z.value:[z.value];for(let W=0,q=B.length;W<q;W++){const H=B[W],Q=_(H),G=x%N,ee=G%Q.boundary,ce=G+ee;x+=ee,ce!==0&&N-ce<Q.storage&&(x+=N-ce),z.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=x,x+=Q.storage}}}const C=x%N;return C>0&&(x+=N-C),A.__size=x,A.__cache={},this}function _(A){const M={boundary:0,storage:0};return typeof A=="number"||typeof A=="boolean"?(M.boundary=4,M.storage=4):A.isVector2?(M.boundary=8,M.storage=8):A.isVector3||A.isColor?(M.boundary=16,M.storage=12):A.isVector4?(M.boundary=16,M.storage=16):A.isMatrix3?(M.boundary=48,M.storage=48):A.isMatrix4?(M.boundary=64,M.storage=64):A.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",A),M}function g(A){const M=A.target;M.removeEventListener("dispose",g);const x=a.indexOf(M.__bindingPointIndex);a.splice(x,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function p(){for(const A in s)i.deleteBuffer(s[A]);a=[],s={},r={}}return{bind:l,update:c,dispose:p}}class ag{constructor(e={}){const{canvas:t=Yh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;const m=new Uint32Array(4),_=new Int32Array(4);let g=null,p=null;const A=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=xt,this.toneMapping=Bn,this.toneMappingExposure=1;const x=this;let N=!1,C=0,P=0,L=null,S=-1,y=null;const R=new dt,z=new dt;let B=null;const W=new it(0);let q=0,H=t.width,Q=t.height,G=1,ee=null,ce=null;const ue=new dt(0,0,H,Q),Ne=new dt(0,0,H,Q);let qe=!1;const Y=new io;let le=!1,ye=!1;const oe=new ft,be=new ft,Ce=new T,ke=new dt,We={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let J=!1;function ae(){return L===null?G:1}let E=n;function re(b,k){return t.getContext(b,k)}try{const b={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Ya}`),t.addEventListener("webglcontextlost",ie,!1),t.addEventListener("webglcontextrestored",Se,!1),t.addEventListener("webglcontextcreationerror",we,!1),E===null){const k="webgl2";if(E=re(k,b),E===null)throw re(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let Z,he,te,Me,pe,w,v,O,I,ne,$,Ie,_e,Ee,Ae,K,de,Le,He,De,$e,Ye,tt,U;function xe(){Z=new up(E),Z.init(),Ye=new Zm(E,Z),he=new rp(E,Z,e,Ye),te=new Ym(E,Z),he.reverseDepthBuffer&&d&&te.buffers.depth.setReversed(!0),Me=new pp(E),pe=new Dm,w=new Km(E,Z,te,pe,he,Ye,Me),v=new op(x),O=new hp(x),I=new yu(E),tt=new ip(E,I),ne=new dp(E,I,Me,tt),$=new gp(E,ne,I,Me),He=new mp(E,he,w),K=new ap(pe),Ie=new Lm(x,v,O,Z,he,tt,K),_e=new sg(x,pe),Ee=new Um,Ae=new zm(Z),Le=new np(x,v,O,te,$,f,l),de=new Xm(x,$,he),U=new rg(E,Me,he,te),De=new sp(E,Z,Me),$e=new fp(E,Z,Me),Me.programs=Ie.programs,x.capabilities=he,x.extensions=Z,x.properties=pe,x.renderLists=Ee,x.shadowMap=de,x.state=te,x.info=Me}xe();const j=new ng(x,E);this.xr=j,this.getContext=function(){return E},this.getContextAttributes=function(){return E.getContextAttributes()},this.forceContextLoss=function(){const b=Z.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=Z.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(b){b!==void 0&&(G=b,this.setSize(H,Q,!1))},this.getSize=function(b){return b.set(H,Q)},this.setSize=function(b,k,V=!0){if(j.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=b,Q=k,t.width=Math.floor(b*G),t.height=Math.floor(k*G),V===!0&&(t.style.width=b+"px",t.style.height=k+"px"),this.setViewport(0,0,b,k)},this.getDrawingBufferSize=function(b){return b.set(H*G,Q*G).floor()},this.setDrawingBufferSize=function(b,k,V){H=b,Q=k,G=V,t.width=Math.floor(b*V),t.height=Math.floor(k*V),this.setViewport(0,0,b,k)},this.getCurrentViewport=function(b){return b.copy(R)},this.getViewport=function(b){return b.copy(ue)},this.setViewport=function(b,k,V,X){b.isVector4?ue.set(b.x,b.y,b.z,b.w):ue.set(b,k,V,X),te.viewport(R.copy(ue).multiplyScalar(G).round())},this.getScissor=function(b){return b.copy(Ne)},this.setScissor=function(b,k,V,X){b.isVector4?Ne.set(b.x,b.y,b.z,b.w):Ne.set(b,k,V,X),te.scissor(z.copy(Ne).multiplyScalar(G).round())},this.getScissorTest=function(){return qe},this.setScissorTest=function(b){te.setScissorTest(qe=b)},this.setOpaqueSort=function(b){ee=b},this.setTransparentSort=function(b){ce=b},this.getClearColor=function(b){return b.copy(Le.getClearColor())},this.setClearColor=function(){Le.setClearColor.apply(Le,arguments)},this.getClearAlpha=function(){return Le.getClearAlpha()},this.setClearAlpha=function(){Le.setClearAlpha.apply(Le,arguments)},this.clear=function(b=!0,k=!0,V=!0){let X=0;if(b){let F=!1;if(L!==null){const ge=L.texture.format;F=ge===eo||ge===Qa||ge===Ja}if(F){const ge=L.texture.type,Pe=ge===En||ge===ii||ge===us||ge===Bi||ge===Za||ge===$a,Oe=Le.getClearColor(),Be=Le.getClearAlpha(),je=Oe.r,Ke=Oe.g,ze=Oe.b;Pe?(m[0]=je,m[1]=Ke,m[2]=ze,m[3]=Be,E.clearBufferuiv(E.COLOR,0,m)):(_[0]=je,_[1]=Ke,_[2]=ze,_[3]=Be,E.clearBufferiv(E.COLOR,0,_))}else X|=E.COLOR_BUFFER_BIT}k&&(X|=E.DEPTH_BUFFER_BIT),V&&(X|=E.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),E.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ie,!1),t.removeEventListener("webglcontextrestored",Se,!1),t.removeEventListener("webglcontextcreationerror",we,!1),Ee.dispose(),Ae.dispose(),pe.dispose(),v.dispose(),O.dispose(),$.dispose(),tt.dispose(),U.dispose(),Ie.dispose(),j.dispose(),j.removeEventListener("sessionstart",Kt),j.removeEventListener("sessionend",ln),cn.stop()};function ie(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),N=!0}function Se(){console.log("THREE.WebGLRenderer: Context Restored."),N=!1;const b=Me.autoReset,k=de.enabled,V=de.autoUpdate,X=de.needsUpdate,F=de.type;xe(),Me.autoReset=b,de.enabled=k,de.autoUpdate=V,de.needsUpdate=X,de.type=F}function we(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Xe(b){const k=b.target;k.removeEventListener("dispose",Xe),Ue(k)}function Ue(b){me(b),pe.remove(b)}function me(b){const k=pe.get(b).programs;k!==void 0&&(k.forEach(function(V){Ie.releaseProgram(V)}),b.isShaderMaterial&&Ie.releaseShaderCache(b))}this.renderBufferDirect=function(b,k,V,X,F,ge){k===null&&(k=We);const Pe=F.isMesh&&F.matrixWorld.determinant()<0,Oe=Gc(b,k,V,X,F);te.setMaterial(X,Pe);let Be=V.index,je=1;if(X.wireframe===!0){if(Be=ne.getWireframeAttribute(V),Be===void 0)return;je=2}const Ke=V.drawRange,ze=V.attributes.position;let rt=Ke.start*je,mt=(Ke.start+Ke.count)*je;ge!==null&&(rt=Math.max(rt,ge.start*je),mt=Math.min(mt,(ge.start+ge.count)*je)),Be!==null?(rt=Math.max(rt,0),mt=Math.min(mt,Be.count)):ze!=null&&(rt=Math.max(rt,0),mt=Math.min(mt,ze.count));const gt=mt-rt;if(gt<0||gt===1/0)return;tt.setup(F,X,Oe,V,Be);let Gt,ot=De;if(Be!==null&&(Gt=I.get(Be),ot=$e,ot.setIndex(Gt)),F.isMesh)X.wireframe===!0?(te.setLineWidth(X.wireframeLinewidth*ae()),ot.setMode(E.LINES)):ot.setMode(E.TRIANGLES);else if(F.isLine){let Ge=X.linewidth;Ge===void 0&&(Ge=1),te.setLineWidth(Ge*ae()),F.isLineSegments?ot.setMode(E.LINES):F.isLineLoop?ot.setMode(E.LINE_LOOP):ot.setMode(E.LINE_STRIP)}else F.isPoints?ot.setMode(E.POINTS):F.isSprite&&ot.setMode(E.TRIANGLES);if(F.isBatchedMesh)if(F._multiDrawInstances!==null)ot.renderMultiDrawInstances(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount,F._multiDrawInstances);else if(Z.get("WEBGL_multi_draw"))ot.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{const Ge=F._multiDrawStarts,mn=F._multiDrawCounts,lt=F._multiDrawCount,Qt=Be?I.get(Be).bytesPerElement:1,hi=pe.get(X).currentProgram.getUniforms();for(let Vt=0;Vt<lt;Vt++)hi.setValue(E,"_gl_DrawID",Vt),ot.render(Ge[Vt]/Qt,mn[Vt])}else if(F.isInstancedMesh)ot.renderInstances(rt,gt,F.count);else if(V.isInstancedBufferGeometry){const Ge=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,mn=Math.min(V.instanceCount,Ge);ot.renderInstances(rt,gt,mn)}else ot.render(rt,gt)};function Fe(b,k,V){b.transparent===!0&&b.side===Mt&&b.forceSinglePass===!1?(b.side=Bt,b.needsUpdate=!0,Ms(b,k,V),b.side=zn,b.needsUpdate=!0,Ms(b,k,V),b.side=Mt):Ms(b,k,V)}this.compile=function(b,k,V=null){V===null&&(V=b),p=Ae.get(V),p.init(k),M.push(p),V.traverseVisible(function(F){F.isLight&&F.layers.test(k.layers)&&(p.pushLight(F),F.castShadow&&p.pushShadow(F))}),b!==V&&b.traverseVisible(function(F){F.isLight&&F.layers.test(k.layers)&&(p.pushLight(F),F.castShadow&&p.pushShadow(F))}),p.setupLights();const X=new Set;return b.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;const ge=F.material;if(ge)if(Array.isArray(ge))for(let Pe=0;Pe<ge.length;Pe++){const Oe=ge[Pe];Fe(Oe,V,F),X.add(Oe)}else Fe(ge,V,F),X.add(ge)}),M.pop(),p=null,X},this.compileAsync=function(b,k,V=null){const X=this.compile(b,k,V);return new Promise(F=>{function ge(){if(X.forEach(function(Pe){pe.get(Pe).currentProgram.isReady()&&X.delete(Pe)}),X.size===0){F(b);return}setTimeout(ge,10)}Z.get("KHR_parallel_shader_compile")!==null?ge():setTimeout(ge,10)})};let Je=null;function ct(b){Je&&Je(b)}function Kt(){cn.stop()}function ln(){cn.start()}const cn=new vc;cn.setAnimationLoop(ct),typeof self<"u"&&cn.setContext(self),this.setAnimationLoop=function(b){Je=b,j.setAnimationLoop(b),b===null?cn.stop():cn.start()},j.addEventListener("sessionstart",Kt),j.addEventListener("sessionend",ln),this.render=function(b,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),j.enabled===!0&&j.isPresenting===!0&&(j.cameraAutoUpdate===!0&&j.updateCamera(k),k=j.getCamera()),b.isScene===!0&&b.onBeforeRender(x,b,k,L),p=Ae.get(b,M.length),p.init(k),M.push(p),be.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),Y.setFromProjectionMatrix(be),ye=this.localClippingEnabled,le=K.init(this.clippingPlanes,ye),g=Ee.get(b,A.length),g.init(),A.push(g),j.enabled===!0&&j.isPresenting===!0){const ge=x.xr.getDepthSensingMesh();ge!==null&&_r(ge,k,-1/0,x.sortObjects)}_r(b,k,0,x.sortObjects),g.finish(),x.sortObjects===!0&&g.sort(ee,ce),J=j.enabled===!1||j.isPresenting===!1||j.hasDepthSensing()===!1,J&&Le.addToRenderList(g,b),this.info.render.frame++,le===!0&&K.beginShadows();const V=p.state.shadowsArray;de.render(V,b,k),le===!0&&K.endShadows(),this.info.autoReset===!0&&this.info.reset();const X=g.opaque,F=g.transmissive;if(p.setupLights(),k.isArrayCamera){const ge=k.cameras;if(F.length>0)for(let Pe=0,Oe=ge.length;Pe<Oe;Pe++){const Be=ge[Pe];mo(X,F,b,Be)}J&&Le.render(b);for(let Pe=0,Oe=ge.length;Pe<Oe;Pe++){const Be=ge[Pe];po(g,b,Be,Be.viewport)}}else F.length>0&&mo(X,F,b,k),J&&Le.render(b),po(g,b,k);L!==null&&(w.updateMultisampleRenderTarget(L),w.updateRenderTargetMipmap(L)),b.isScene===!0&&b.onAfterRender(x,b,k),tt.resetDefaultState(),S=-1,y=null,M.pop(),M.length>0?(p=M[M.length-1],le===!0&&K.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,A.pop(),A.length>0?g=A[A.length-1]:g=null};function _r(b,k,V,X){if(b.visible===!1)return;if(b.layers.test(k.layers)){if(b.isGroup)V=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(k);else if(b.isLight)p.pushLight(b),b.castShadow&&p.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||Y.intersectsSprite(b)){X&&ke.setFromMatrixPosition(b.matrixWorld).applyMatrix4(be);const Pe=$.update(b),Oe=b.material;Oe.visible&&g.push(b,Pe,Oe,V,ke.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||Y.intersectsObject(b))){const Pe=$.update(b),Oe=b.material;if(X&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),ke.copy(b.boundingSphere.center)):(Pe.boundingSphere===null&&Pe.computeBoundingSphere(),ke.copy(Pe.boundingSphere.center)),ke.applyMatrix4(b.matrixWorld).applyMatrix4(be)),Array.isArray(Oe)){const Be=Pe.groups;for(let je=0,Ke=Be.length;je<Ke;je++){const ze=Be[je],rt=Oe[ze.materialIndex];rt&&rt.visible&&g.push(b,Pe,rt,V,ke.z,ze)}}else Oe.visible&&g.push(b,Pe,Oe,V,ke.z,null)}}const ge=b.children;for(let Pe=0,Oe=ge.length;Pe<Oe;Pe++)_r(ge[Pe],k,V,X)}function po(b,k,V,X){const F=b.opaque,ge=b.transmissive,Pe=b.transparent;p.setupLightsView(V),le===!0&&K.setGlobalState(x.clippingPlanes,V),X&&te.viewport(R.copy(X)),F.length>0&&bs(F,k,V),ge.length>0&&bs(ge,k,V),Pe.length>0&&bs(Pe,k,V),te.buffers.depth.setTest(!0),te.buffers.depth.setMask(!0),te.buffers.color.setMask(!0),te.setPolygonOffset(!1)}function mo(b,k,V,X){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[X.id]===void 0&&(p.state.transmissionRenderTarget[X.id]=new si(1,1,{generateMipmaps:!0,type:Z.has("EXT_color_buffer_half_float")||Z.has("EXT_color_buffer_float")?vs:En,minFilter:ni,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:st.workingColorSpace}));const ge=p.state.transmissionRenderTarget[X.id],Pe=X.viewport||R;ge.setSize(Pe.z,Pe.w);const Oe=x.getRenderTarget();x.setRenderTarget(ge),x.getClearColor(W),q=x.getClearAlpha(),q<1&&x.setClearColor(16777215,.5),x.clear(),J&&Le.render(V);const Be=x.toneMapping;x.toneMapping=Bn;const je=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),p.setupLightsView(X),le===!0&&K.setGlobalState(x.clippingPlanes,X),bs(b,V,X),w.updateMultisampleRenderTarget(ge),w.updateRenderTargetMipmap(ge),Z.has("WEBGL_multisampled_render_to_texture")===!1){let Ke=!1;for(let ze=0,rt=k.length;ze<rt;ze++){const mt=k[ze],gt=mt.object,Gt=mt.geometry,ot=mt.material,Ge=mt.group;if(ot.side===Mt&&gt.layers.test(X.layers)){const mn=ot.side;ot.side=Bt,ot.needsUpdate=!0,go(gt,V,X,Gt,ot,Ge),ot.side=mn,ot.needsUpdate=!0,Ke=!0}}Ke===!0&&(w.updateMultisampleRenderTarget(ge),w.updateRenderTargetMipmap(ge))}x.setRenderTarget(Oe),x.setClearColor(W,q),je!==void 0&&(X.viewport=je),x.toneMapping=Be}function bs(b,k,V){const X=k.isScene===!0?k.overrideMaterial:null;for(let F=0,ge=b.length;F<ge;F++){const Pe=b[F],Oe=Pe.object,Be=Pe.geometry,je=X===null?Pe.material:X,Ke=Pe.group;Oe.layers.test(V.layers)&&go(Oe,k,V,Be,je,Ke)}}function go(b,k,V,X,F,ge){b.onBeforeRender(x,k,V,X,F,ge),b.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),F.onBeforeRender(x,k,V,X,b,ge),F.transparent===!0&&F.side===Mt&&F.forceSinglePass===!1?(F.side=Bt,F.needsUpdate=!0,x.renderBufferDirect(V,k,X,F,b,ge),F.side=zn,F.needsUpdate=!0,x.renderBufferDirect(V,k,X,F,b,ge),F.side=Mt):x.renderBufferDirect(V,k,X,F,b,ge),b.onAfterRender(x,k,V,X,F,ge)}function Ms(b,k,V){k.isScene!==!0&&(k=We);const X=pe.get(b),F=p.state.lights,ge=p.state.shadowsArray,Pe=F.state.version,Oe=Ie.getParameters(b,F.state,ge,k,V),Be=Ie.getProgramCacheKey(Oe);let je=X.programs;X.environment=b.isMeshStandardMaterial?k.environment:null,X.fog=k.fog,X.envMap=(b.isMeshStandardMaterial?O:v).get(b.envMap||X.environment),X.envMapRotation=X.environment!==null&&b.envMap===null?k.environmentRotation:b.envMapRotation,je===void 0&&(b.addEventListener("dispose",Xe),je=new Map,X.programs=je);let Ke=je.get(Be);if(Ke!==void 0){if(X.currentProgram===Ke&&X.lightsStateVersion===Pe)return vo(b,Oe),Ke}else Oe.uniforms=Ie.getUniforms(b),b.onBeforeCompile(Oe,x),Ke=Ie.acquireProgram(Oe,Be),je.set(Be,Ke),X.uniforms=Oe.uniforms;const ze=X.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(ze.clippingPlanes=K.uniform),vo(b,Oe),X.needsLights=Vc(b),X.lightsStateVersion=Pe,X.needsLights&&(ze.ambientLightColor.value=F.state.ambient,ze.lightProbe.value=F.state.probe,ze.directionalLights.value=F.state.directional,ze.directionalLightShadows.value=F.state.directionalShadow,ze.spotLights.value=F.state.spot,ze.spotLightShadows.value=F.state.spotShadow,ze.rectAreaLights.value=F.state.rectArea,ze.ltc_1.value=F.state.rectAreaLTC1,ze.ltc_2.value=F.state.rectAreaLTC2,ze.pointLights.value=F.state.point,ze.pointLightShadows.value=F.state.pointShadow,ze.hemisphereLights.value=F.state.hemi,ze.directionalShadowMap.value=F.state.directionalShadowMap,ze.directionalShadowMatrix.value=F.state.directionalShadowMatrix,ze.spotShadowMap.value=F.state.spotShadowMap,ze.spotLightMatrix.value=F.state.spotLightMatrix,ze.spotLightMap.value=F.state.spotLightMap,ze.pointShadowMap.value=F.state.pointShadowMap,ze.pointShadowMatrix.value=F.state.pointShadowMatrix),X.currentProgram=Ke,X.uniformsList=null,Ke}function _o(b){if(b.uniformsList===null){const k=b.currentProgram.getUniforms();b.uniformsList=ir.seqWithValue(k.seq,b.uniforms)}return b.uniformsList}function vo(b,k){const V=pe.get(b);V.outputColorSpace=k.outputColorSpace,V.batching=k.batching,V.batchingColor=k.batchingColor,V.instancing=k.instancing,V.instancingColor=k.instancingColor,V.instancingMorph=k.instancingMorph,V.skinning=k.skinning,V.morphTargets=k.morphTargets,V.morphNormals=k.morphNormals,V.morphColors=k.morphColors,V.morphTargetsCount=k.morphTargetsCount,V.numClippingPlanes=k.numClippingPlanes,V.numIntersection=k.numClipIntersection,V.vertexAlphas=k.vertexAlphas,V.vertexTangents=k.vertexTangents,V.toneMapping=k.toneMapping}function Gc(b,k,V,X,F){k.isScene!==!0&&(k=We),w.resetTextureUnits();const ge=k.fog,Pe=X.isMeshStandardMaterial?k.environment:null,Oe=L===null?x.outputColorSpace:L.isXRRenderTarget===!0?L.texture.colorSpace:Hi,Be=(X.isMeshStandardMaterial?O:v).get(X.envMap||Pe),je=X.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,Ke=!!V.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),ze=!!V.morphAttributes.position,rt=!!V.morphAttributes.normal,mt=!!V.morphAttributes.color;let gt=Bn;X.toneMapped&&(L===null||L.isXRRenderTarget===!0)&&(gt=x.toneMapping);const Gt=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,ot=Gt!==void 0?Gt.length:0,Ge=pe.get(X),mn=p.state.lights;if(le===!0&&(ye===!0||b!==y)){const Zt=b===y&&X.id===S;K.setState(X,b,Zt)}let lt=!1;X.version===Ge.__version?(Ge.needsLights&&Ge.lightsStateVersion!==mn.state.version||Ge.outputColorSpace!==Oe||F.isBatchedMesh&&Ge.batching===!1||!F.isBatchedMesh&&Ge.batching===!0||F.isBatchedMesh&&Ge.batchingColor===!0&&F.colorTexture===null||F.isBatchedMesh&&Ge.batchingColor===!1&&F.colorTexture!==null||F.isInstancedMesh&&Ge.instancing===!1||!F.isInstancedMesh&&Ge.instancing===!0||F.isSkinnedMesh&&Ge.skinning===!1||!F.isSkinnedMesh&&Ge.skinning===!0||F.isInstancedMesh&&Ge.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&Ge.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&Ge.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&Ge.instancingMorph===!1&&F.morphTexture!==null||Ge.envMap!==Be||X.fog===!0&&Ge.fog!==ge||Ge.numClippingPlanes!==void 0&&(Ge.numClippingPlanes!==K.numPlanes||Ge.numIntersection!==K.numIntersection)||Ge.vertexAlphas!==je||Ge.vertexTangents!==Ke||Ge.morphTargets!==ze||Ge.morphNormals!==rt||Ge.morphColors!==mt||Ge.toneMapping!==gt||Ge.morphTargetsCount!==ot)&&(lt=!0):(lt=!0,Ge.__version=X.version);let Qt=Ge.currentProgram;lt===!0&&(Qt=Ms(X,k,F));let hi=!1,Vt=!1,qi=!1;const _t=Qt.getUniforms(),hn=Ge.uniforms;if(te.useProgram(Qt.program)&&(hi=!0,Vt=!0,qi=!0),X.id!==S&&(S=X.id,Vt=!0),hi||y!==b){te.buffers.depth.getReversed()?(oe.copy(b.projectionMatrix),Kh(oe),Zh(oe),_t.setValue(E,"projectionMatrix",oe)):_t.setValue(E,"projectionMatrix",b.projectionMatrix),_t.setValue(E,"viewMatrix",b.matrixWorldInverse);const An=_t.map.cameraPosition;An!==void 0&&An.setValue(E,Ce.setFromMatrixPosition(b.matrixWorld)),he.logarithmicDepthBuffer&&_t.setValue(E,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&_t.setValue(E,"isOrthographic",b.isOrthographicCamera===!0),y!==b&&(y=b,Vt=!0,qi=!0)}if(F.isSkinnedMesh){_t.setOptional(E,F,"bindMatrix"),_t.setOptional(E,F,"bindMatrixInverse");const Zt=F.skeleton;Zt&&(Zt.boneTexture===null&&Zt.computeBoneTexture(),_t.setValue(E,"boneTexture",Zt.boneTexture,w))}F.isBatchedMesh&&(_t.setOptional(E,F,"batchingTexture"),_t.setValue(E,"batchingTexture",F._matricesTexture,w),_t.setOptional(E,F,"batchingIdTexture"),_t.setValue(E,"batchingIdTexture",F._indirectTexture,w),_t.setOptional(E,F,"batchingColorTexture"),F._colorsTexture!==null&&_t.setValue(E,"batchingColorTexture",F._colorsTexture,w));const Yi=V.morphAttributes;if((Yi.position!==void 0||Yi.normal!==void 0||Yi.color!==void 0)&&He.update(F,V,Qt),(Vt||Ge.receiveShadow!==F.receiveShadow)&&(Ge.receiveShadow=F.receiveShadow,_t.setValue(E,"receiveShadow",F.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(hn.envMap.value=Be,hn.flipEnvMap.value=Be.isCubeTexture&&Be.isRenderTargetTexture===!1?-1:1),X.isMeshStandardMaterial&&X.envMap===null&&k.environment!==null&&(hn.envMapIntensity.value=k.environmentIntensity),Vt&&(_t.setValue(E,"toneMappingExposure",x.toneMappingExposure),Ge.needsLights&&Hc(hn,qi),ge&&X.fog===!0&&_e.refreshFogUniforms(hn,ge),_e.refreshMaterialUniforms(hn,X,G,Q,p.state.transmissionRenderTarget[b.id]),ir.upload(E,_o(Ge),hn,w)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(ir.upload(E,_o(Ge),hn,w),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&_t.setValue(E,"center",F.center),_t.setValue(E,"modelViewMatrix",F.modelViewMatrix),_t.setValue(E,"normalMatrix",F.normalMatrix),_t.setValue(E,"modelMatrix",F.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){const Zt=X.uniformsGroups;for(let An=0,Rn=Zt.length;An<Rn;An++){const xo=Zt[An];U.update(xo,Qt),U.bind(xo,Qt)}}return Qt}function Hc(b,k){b.ambientLightColor.needsUpdate=k,b.lightProbe.needsUpdate=k,b.directionalLights.needsUpdate=k,b.directionalLightShadows.needsUpdate=k,b.pointLights.needsUpdate=k,b.pointLightShadows.needsUpdate=k,b.spotLights.needsUpdate=k,b.spotLightShadows.needsUpdate=k,b.rectAreaLights.needsUpdate=k,b.hemisphereLights.needsUpdate=k}function Vc(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return L},this.setRenderTargetTextures=function(b,k,V){pe.get(b.texture).__webglTexture=k,pe.get(b.depthTexture).__webglTexture=V;const X=pe.get(b);X.__hasExternalTextures=!0,X.__autoAllocateDepthBuffer=V===void 0,X.__autoAllocateDepthBuffer||Z.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),X.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(b,k){const V=pe.get(b);V.__webglFramebuffer=k,V.__useDefaultFramebuffer=k===void 0},this.setRenderTarget=function(b,k=0,V=0){L=b,C=k,P=V;let X=!0,F=null,ge=!1,Pe=!1;if(b){const Be=pe.get(b);if(Be.__useDefaultFramebuffer!==void 0)te.bindFramebuffer(E.FRAMEBUFFER,null),X=!1;else if(Be.__webglFramebuffer===void 0)w.setupRenderTarget(b);else if(Be.__hasExternalTextures)w.rebindTextures(b,pe.get(b.texture).__webglTexture,pe.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){const ze=b.depthTexture;if(Be.__boundDepthTexture!==ze){if(ze!==null&&pe.has(ze)&&(b.width!==ze.image.width||b.height!==ze.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");w.setupDepthRenderbuffer(b)}}const je=b.texture;(je.isData3DTexture||je.isDataArrayTexture||je.isCompressedArrayTexture)&&(Pe=!0);const Ke=pe.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Ke[k])?F=Ke[k][V]:F=Ke[k],ge=!0):b.samples>0&&w.useMultisampledRTT(b)===!1?F=pe.get(b).__webglMultisampledFramebuffer:Array.isArray(Ke)?F=Ke[V]:F=Ke,R.copy(b.viewport),z.copy(b.scissor),B=b.scissorTest}else R.copy(ue).multiplyScalar(G).floor(),z.copy(Ne).multiplyScalar(G).floor(),B=qe;if(te.bindFramebuffer(E.FRAMEBUFFER,F)&&X&&te.drawBuffers(b,F),te.viewport(R),te.scissor(z),te.setScissorTest(B),ge){const Be=pe.get(b.texture);E.framebufferTexture2D(E.FRAMEBUFFER,E.COLOR_ATTACHMENT0,E.TEXTURE_CUBE_MAP_POSITIVE_X+k,Be.__webglTexture,V)}else if(Pe){const Be=pe.get(b.texture),je=k||0;E.framebufferTextureLayer(E.FRAMEBUFFER,E.COLOR_ATTACHMENT0,Be.__webglTexture,V||0,je)}S=-1},this.readRenderTargetPixels=function(b,k,V,X,F,ge,Pe){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Oe=pe.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Pe!==void 0&&(Oe=Oe[Pe]),Oe){te.bindFramebuffer(E.FRAMEBUFFER,Oe);try{const Be=b.texture,je=Be.format,Ke=Be.type;if(!he.textureFormatReadable(je)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!he.textureTypeReadable(Ke)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=b.width-X&&V>=0&&V<=b.height-F&&E.readPixels(k,V,X,F,Ye.convert(je),Ye.convert(Ke),ge)}finally{const Be=L!==null?pe.get(L).__webglFramebuffer:null;te.bindFramebuffer(E.FRAMEBUFFER,Be)}}},this.readRenderTargetPixelsAsync=async function(b,k,V,X,F,ge,Pe){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Oe=pe.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Pe!==void 0&&(Oe=Oe[Pe]),Oe){const Be=b.texture,je=Be.format,Ke=Be.type;if(!he.textureFormatReadable(je))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!he.textureTypeReadable(Ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(k>=0&&k<=b.width-X&&V>=0&&V<=b.height-F){te.bindFramebuffer(E.FRAMEBUFFER,Oe);const ze=E.createBuffer();E.bindBuffer(E.PIXEL_PACK_BUFFER,ze),E.bufferData(E.PIXEL_PACK_BUFFER,ge.byteLength,E.STREAM_READ),E.readPixels(k,V,X,F,Ye.convert(je),Ye.convert(Ke),0);const rt=L!==null?pe.get(L).__webglFramebuffer:null;te.bindFramebuffer(E.FRAMEBUFFER,rt);const mt=E.fenceSync(E.SYNC_GPU_COMMANDS_COMPLETE,0);return E.flush(),await jh(E,mt,4),E.bindBuffer(E.PIXEL_PACK_BUFFER,ze),E.getBufferSubData(E.PIXEL_PACK_BUFFER,0,ge),E.deleteBuffer(ze),E.deleteSync(mt),ge}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(b,k=null,V=0){b.isTexture!==!0&&(ts("WebGLRenderer: copyFramebufferToTexture function signature has changed."),k=arguments[0]||null,b=arguments[1]);const X=Math.pow(2,-V),F=Math.floor(b.image.width*X),ge=Math.floor(b.image.height*X),Pe=k!==null?k.x:0,Oe=k!==null?k.y:0;w.setTexture2D(b,0),E.copyTexSubImage2D(E.TEXTURE_2D,V,0,0,Pe,Oe,F,ge),te.unbindTexture()},this.copyTextureToTexture=function(b,k,V=null,X=null,F=0){b.isTexture!==!0&&(ts("WebGLRenderer: copyTextureToTexture function signature has changed."),X=arguments[0]||null,b=arguments[1],k=arguments[2],F=arguments[3]||0,V=null);let ge,Pe,Oe,Be,je,Ke,ze,rt,mt;const gt=b.isCompressedTexture?b.mipmaps[F]:b.image;V!==null?(ge=V.max.x-V.min.x,Pe=V.max.y-V.min.y,Oe=V.isBox3?V.max.z-V.min.z:1,Be=V.min.x,je=V.min.y,Ke=V.isBox3?V.min.z:0):(ge=gt.width,Pe=gt.height,Oe=gt.depth||1,Be=0,je=0,Ke=0),X!==null?(ze=X.x,rt=X.y,mt=X.z):(ze=0,rt=0,mt=0);const Gt=Ye.convert(k.format),ot=Ye.convert(k.type);let Ge;k.isData3DTexture?(w.setTexture3D(k,0),Ge=E.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(w.setTexture2DArray(k,0),Ge=E.TEXTURE_2D_ARRAY):(w.setTexture2D(k,0),Ge=E.TEXTURE_2D),E.pixelStorei(E.UNPACK_FLIP_Y_WEBGL,k.flipY),E.pixelStorei(E.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),E.pixelStorei(E.UNPACK_ALIGNMENT,k.unpackAlignment);const mn=E.getParameter(E.UNPACK_ROW_LENGTH),lt=E.getParameter(E.UNPACK_IMAGE_HEIGHT),Qt=E.getParameter(E.UNPACK_SKIP_PIXELS),hi=E.getParameter(E.UNPACK_SKIP_ROWS),Vt=E.getParameter(E.UNPACK_SKIP_IMAGES);E.pixelStorei(E.UNPACK_ROW_LENGTH,gt.width),E.pixelStorei(E.UNPACK_IMAGE_HEIGHT,gt.height),E.pixelStorei(E.UNPACK_SKIP_PIXELS,Be),E.pixelStorei(E.UNPACK_SKIP_ROWS,je),E.pixelStorei(E.UNPACK_SKIP_IMAGES,Ke);const qi=b.isDataArrayTexture||b.isData3DTexture,_t=k.isDataArrayTexture||k.isData3DTexture;if(b.isRenderTargetTexture||b.isDepthTexture){const hn=pe.get(b),Yi=pe.get(k),Zt=pe.get(hn.__renderTarget),An=pe.get(Yi.__renderTarget);te.bindFramebuffer(E.READ_FRAMEBUFFER,Zt.__webglFramebuffer),te.bindFramebuffer(E.DRAW_FRAMEBUFFER,An.__webglFramebuffer);for(let Rn=0;Rn<Oe;Rn++)qi&&E.framebufferTextureLayer(E.READ_FRAMEBUFFER,E.COLOR_ATTACHMENT0,pe.get(b).__webglTexture,F,Ke+Rn),b.isDepthTexture?(_t&&E.framebufferTextureLayer(E.DRAW_FRAMEBUFFER,E.COLOR_ATTACHMENT0,pe.get(k).__webglTexture,F,mt+Rn),E.blitFramebuffer(Be,je,ge,Pe,ze,rt,ge,Pe,E.DEPTH_BUFFER_BIT,E.NEAREST)):_t?E.copyTexSubImage3D(Ge,F,ze,rt,mt+Rn,Be,je,ge,Pe):E.copyTexSubImage2D(Ge,F,ze,rt,mt+Rn,Be,je,ge,Pe);te.bindFramebuffer(E.READ_FRAMEBUFFER,null),te.bindFramebuffer(E.DRAW_FRAMEBUFFER,null)}else _t?b.isDataTexture||b.isData3DTexture?E.texSubImage3D(Ge,F,ze,rt,mt,ge,Pe,Oe,Gt,ot,gt.data):k.isCompressedArrayTexture?E.compressedTexSubImage3D(Ge,F,ze,rt,mt,ge,Pe,Oe,Gt,gt.data):E.texSubImage3D(Ge,F,ze,rt,mt,ge,Pe,Oe,Gt,ot,gt):b.isDataTexture?E.texSubImage2D(E.TEXTURE_2D,F,ze,rt,ge,Pe,Gt,ot,gt.data):b.isCompressedTexture?E.compressedTexSubImage2D(E.TEXTURE_2D,F,ze,rt,gt.width,gt.height,Gt,gt.data):E.texSubImage2D(E.TEXTURE_2D,F,ze,rt,ge,Pe,Gt,ot,gt);E.pixelStorei(E.UNPACK_ROW_LENGTH,mn),E.pixelStorei(E.UNPACK_IMAGE_HEIGHT,lt),E.pixelStorei(E.UNPACK_SKIP_PIXELS,Qt),E.pixelStorei(E.UNPACK_SKIP_ROWS,hi),E.pixelStorei(E.UNPACK_SKIP_IMAGES,Vt),F===0&&k.generateMipmaps&&E.generateMipmap(Ge),te.unbindTexture()},this.copyTextureToTexture3D=function(b,k,V=null,X=null,F=0){return b.isTexture!==!0&&(ts("WebGLRenderer: copyTextureToTexture3D function signature has changed."),V=arguments[0]||null,X=arguments[1]||null,b=arguments[2],k=arguments[3],F=arguments[4]||0),ts('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(b,k,V,X,F)},this.initRenderTarget=function(b){pe.get(b).__webglFramebuffer===void 0&&w.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?w.setTextureCube(b,0):b.isData3DTexture?w.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?w.setTexture2DArray(b,0):w.setTexture2D(b,0),te.unbindTexture()},this.resetState=function(){C=0,P=0,L=null,te.reset(),tt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Sn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=st._getDrawingBufferColorSpace(e),t.unpackColorSpace=st._getUnpackColorSpace()}}class ro{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new it(e),this.near=t,this.far=n}clone(){return new ro(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Ec extends wt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new fn,this.environmentIntensity=1,this.environmentRotation=new fn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class Tc extends Vi{static get type(){return"LineBasicMaterial"}constructor(e){super(),this.isLineBasicMaterial=!0,this.color=new it(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const ar=new T,or=new T,vl=new ft,Ji=new fr,Ws=new dr,qr=new T,xl=new T;class og extends wt{constructor(e=new Dt,t=new Tc){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)ar.fromBufferAttribute(t,s-1),or.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=ar.distanceTo(or);e.setAttribute("lineDistance",new at(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ws.copy(n.boundingSphere),Ws.applyMatrix4(s),Ws.radius+=r,e.ray.intersectsSphere(Ws)===!1)return;vl.copy(s).invert(),Ji.copy(e.ray).applyMatrix4(vl);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const f=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let _=f,g=m-1;_<g;_+=c){const p=h.getX(_),A=h.getX(_+1),M=Xs(this,e,Ji,l,p,A);M&&t.push(M)}if(this.isLineLoop){const _=h.getX(m-1),g=h.getX(f),p=Xs(this,e,Ji,l,_,g);p&&t.push(p)}}else{const f=Math.max(0,a.start),m=Math.min(d.count,a.start+a.count);for(let _=f,g=m-1;_<g;_+=c){const p=Xs(this,e,Ji,l,_,_+1);p&&t.push(p)}if(this.isLineLoop){const _=Xs(this,e,Ji,l,m-1,f);_&&t.push(_)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Xs(i,e,t,n,s,r){const a=i.geometry.attributes.position;if(ar.fromBufferAttribute(a,s),or.fromBufferAttribute(a,r),t.distanceSqToSegment(ar,or,qr,xl)>n)return;qr.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(qr);if(!(l<e.near||l>e.far))return{distance:l,point:xl.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}const yl=new T,bl=new T;class lg extends og{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)yl.fromBufferAttribute(t,s),bl.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+yl.distanceTo(bl);e.setAttribute("lineDistance",new at(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class jt extends zt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class pn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){const n=this.getLengths();let s=0;const r=n.length;let a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);const h=n[s],d=n[s+1]-h,f=(a-h)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);const a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new fe:new T);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){const n=new T,s=[],r=[],a=[],o=new T,l=new ft;for(let f=0;f<=e;f++){const m=f/e;s[f]=this.getTangentAt(m,new T)}r[0]=new T,a[0]=new T;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();const m=Math.acos(Rt(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,m))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(Rt(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let m=1;m<=e;m++)r[m].applyMatrix4(l.makeRotationAxis(s[m],f*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class ao extends pn{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new fe){const n=t,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);const o=this.aStartAngle+e*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class cg extends ao{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function oo(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,s(a,o,d,f)},calc:function(r){const a=r*r,o=a*r;return i+e*r+t*a+n*o}}}const qs=new T,Yr=new oo,jr=new oo,Kr=new oo;class Ot extends pn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new T){const n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(qs.subVectors(s[0],s[1]).add(s[0]),c=qs);const u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(qs.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=qs),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let m=Math.pow(c.distanceToSquared(u),f),_=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);_<1e-4&&(_=1),m<1e-4&&(m=_),g<1e-4&&(g=_),Yr.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,m,_,g),jr.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,m,_,g),Kr.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,m,_,g)}else this.curveType==="catmullrom"&&(Yr.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),jr.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Kr.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Yr.calc(l),jr.calc(l),Kr.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new T().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Ml(i,e,t,n,s){const r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function hg(i,e){const t=1-i;return t*t*e}function ug(i,e){return 2*(1-i)*i*e}function dg(i,e){return i*i*e}function rs(i,e,t,n){return hg(i,e)+ug(i,t)+dg(i,n)}function fg(i,e){const t=1-i;return t*t*t*e}function pg(i,e){const t=1-i;return 3*t*t*i*e}function mg(i,e){return 3*(1-i)*i*i*e}function gg(i,e){return i*i*i*e}function as(i,e,t,n,s){return fg(i,e)+pg(i,t)+mg(i,n)+gg(i,s)}class Ac extends pn{constructor(e=new fe,t=new fe,n=new fe,s=new fe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new fe){const n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(as(e,s.x,r.x,a.x,o.x),as(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class _g extends pn{constructor(e=new T,t=new T,n=new T,s=new T){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new T){const n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(as(e,s.x,r.x,a.x,o.x),as(e,s.y,r.y,a.y,o.y),as(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Rc extends pn{constructor(e=new fe,t=new fe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new fe){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new fe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class vg extends pn{constructor(e=new T,t=new T){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new T){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new T){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Pc extends pn{constructor(e=new fe,t=new fe,n=new fe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new fe){const n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(rs(e,s.x,r.x,a.x),rs(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Cc extends pn{constructor(e=new T,t=new T,n=new T){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new T){const n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(rs(e,s.x,r.x,a.x),rs(e,s.y,r.y,a.y),rs(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Lc extends pn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new fe){const n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(Ml(o,l.x,c.x,h.x,u.x),Ml(o,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new fe().fromArray(s))}return this}}var lr=Object.freeze({__proto__:null,ArcCurve:cg,CatmullRomCurve3:Ot,CubicBezierCurve:Ac,CubicBezierCurve3:_g,EllipseCurve:ao,LineCurve:Rc,LineCurve3:vg,QuadraticBezierCurve:Pc,QuadraticBezierCurve3:Cc,SplineCurve:Lc});class xg extends pn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new lr[n](t,e))}return this}getPoint(e,t){const n=e*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){const s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){const s=e.curves[t];this.curves.push(new lr[s.type]().fromJSON(s))}return this}}class Ga extends xg{constructor(e){super(),this.type="Path",this.currentPoint=new fe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const n=new Rc(this.currentPoint.clone(),new fe(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){const r=new Pc(this.currentPoint.clone(),new fe(e,t),new fe(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,a){const o=new Ac(this.currentPoint.clone(),new fe(e,t),new fe(n,s),new fe(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),n=new Lc(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,s,r,a),this}absarc(e,t,n,s,r,a){return this.absellipse(e,t,n,n,s,r,a),this}ellipse(e,t,n,s,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,s,r,a,o,l),this}absellipse(e,t,n,s,r,a,o,l){const c=new ao(e,t,n,s,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class ys extends Dt{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);const r=[],a=[],o=[],l=[],c=new T,h=new fe;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){const f=n+u/t*s;c.x=e*Math.cos(f),c.y=e*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new at(a,3)),this.setAttribute("normal",new at(o,3)),this.setAttribute("uv",new at(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ys(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class ve extends Dt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],u=[],d=[],f=[];let m=0;const _=[],g=n/2;let p=0;A(),a===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new at(u,3)),this.setAttribute("normal",new at(d,3)),this.setAttribute("uv",new at(f,2));function A(){const x=new T,N=new T;let C=0;const P=(t-e)/n;for(let L=0;L<=r;L++){const S=[],y=L/r,R=y*(t-e)+e;for(let z=0;z<=s;z++){const B=z/s,W=B*l+o,q=Math.sin(W),H=Math.cos(W);N.x=R*q,N.y=-y*n+g,N.z=R*H,u.push(N.x,N.y,N.z),x.set(q,P,H).normalize(),d.push(x.x,x.y,x.z),f.push(B,1-y),S.push(m++)}_.push(S)}for(let L=0;L<s;L++)for(let S=0;S<r;S++){const y=_[S][L],R=_[S+1][L],z=_[S+1][L+1],B=_[S][L+1];(e>0||S!==0)&&(h.push(y,R,B),C+=3),(t>0||S!==r-1)&&(h.push(R,z,B),C+=3)}c.addGroup(p,C,0),p+=C}function M(x){const N=m,C=new fe,P=new T;let L=0;const S=x===!0?e:t,y=x===!0?1:-1;for(let z=1;z<=s;z++)u.push(0,g*y,0),d.push(0,y,0),f.push(.5,.5),m++;const R=m;for(let z=0;z<=s;z++){const W=z/s*l+o,q=Math.cos(W),H=Math.sin(W);P.x=S*H,P.y=g*y,P.z=S*q,u.push(P.x,P.y,P.z),d.push(0,y,0),C.x=q*.5+.5,C.y=H*.5*y+.5,f.push(C.x,C.y),m++}for(let z=0;z<s;z++){const B=N+z,W=R+z;x===!0?h.push(W,W+1,B):h.push(W+1,W,B),L+=3}c.addGroup(p,L,x===!0?1:2),p+=L}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ve(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class ci extends Ga{constructor(e){super(e),this.uuid=li(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){const s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){const s=e.holes[t];this.holes.push(new Ga().fromJSON(s))}return this}}const yg={triangulate:function(i,e,t=2){const n=e&&e.length,s=n?e[0]*t:i.length;let r=Dc(i,0,s,t,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c,h,u,d,f;if(n&&(r=Eg(i,e,r,t)),i.length>80*t){o=c=i[0],l=h=i[1];for(let m=t;m<s;m+=t)u=i[m],d=i[m+1],u<o&&(o=u),d<l&&(l=d),u>c&&(c=u),d>h&&(h=d);f=Math.max(c-o,h-l),f=f!==0?32767/f:0}return ps(r,a,t,o,l,f,0),a}};function Dc(i,e,t,n,s){let r,a;if(s===kg(i,e,t,n)>0)for(r=e;r<t;r+=n)a=Sl(r,i[r],i[r+1],a);else for(r=t-n;r>=e;r-=n)a=Sl(r,i[r],i[r+1],a);return a&&mr(a,a.next)&&(gs(a),a=a.next),a}function ri(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(mr(t,t.next)||yt(t.prev,t,t.next)===0)){if(gs(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function ps(i,e,t,n,s,r,a){if(!i)return;!a&&r&&Cg(i,n,s,r);let o=i,l,c;for(;i.prev!==i.next;){if(l=i.prev,c=i.next,r?Mg(i,n,s,r):bg(i)){e.push(l.i/t|0),e.push(i.i/t|0),e.push(c.i/t|0),gs(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=Sg(ri(i),e,t),ps(i,e,t,n,s,r,2)):a===2&&wg(i,e,t,n,s,r):ps(ri(i),e,t,n,s,r,1);break}}}function bg(i){const e=i.prev,t=i,n=i.next;if(yt(e,t,n)>=0)return!1;const s=e.x,r=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=s<r?s<a?s:a:r<a?r:a,u=o<l?o<c?o:c:l<c?l:c,d=s>r?s>a?s:a:r>a?r:a,f=o>l?o>c?o:c:l>c?l:c;let m=n.next;for(;m!==e;){if(m.x>=h&&m.x<=d&&m.y>=u&&m.y<=f&&Ci(s,o,r,l,a,c,m.x,m.y)&&yt(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Mg(i,e,t,n){const s=i.prev,r=i,a=i.next;if(yt(s,r,a)>=0)return!1;const o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,d=a.y,f=o<l?o<c?o:c:l<c?l:c,m=h<u?h<d?h:d:u<d?u:d,_=o>l?o>c?o:c:l>c?l:c,g=h>u?h>d?h:d:u>d?u:d,p=Ha(f,m,e,t,n),A=Ha(_,g,e,t,n);let M=i.prevZ,x=i.nextZ;for(;M&&M.z>=p&&x&&x.z<=A;){if(M.x>=f&&M.x<=_&&M.y>=m&&M.y<=g&&M!==s&&M!==a&&Ci(o,h,l,u,c,d,M.x,M.y)&&yt(M.prev,M,M.next)>=0||(M=M.prevZ,x.x>=f&&x.x<=_&&x.y>=m&&x.y<=g&&x!==s&&x!==a&&Ci(o,h,l,u,c,d,x.x,x.y)&&yt(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;M&&M.z>=p;){if(M.x>=f&&M.x<=_&&M.y>=m&&M.y<=g&&M!==s&&M!==a&&Ci(o,h,l,u,c,d,M.x,M.y)&&yt(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;x&&x.z<=A;){if(x.x>=f&&x.x<=_&&x.y>=m&&x.y<=g&&x!==s&&x!==a&&Ci(o,h,l,u,c,d,x.x,x.y)&&yt(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function Sg(i,e,t){let n=i;do{const s=n.prev,r=n.next.next;!mr(s,r)&&Ic(s,n,n.next,r)&&ms(s,r)&&ms(r,s)&&(e.push(s.i/t|0),e.push(n.i/t|0),e.push(r.i/t|0),gs(n),gs(n.next),n=i=r),n=n.next}while(n!==i);return ri(n)}function wg(i,e,t,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Ig(a,o)){let l=Uc(a,o);a=ri(a,a.next),l=ri(l,l.next),ps(a,e,t,n,s,r,0),ps(l,e,t,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function Eg(i,e,t,n){const s=[];let r,a,o,l,c;for(r=0,a=e.length;r<a;r++)o=e[r]*n,l=r<a-1?e[r+1]*n:i.length,c=Dc(i,o,l,n,!1),c===c.next&&(c.steiner=!0),s.push(Dg(c));for(s.sort(Tg),r=0;r<s.length;r++)t=Ag(s[r],t);return t}function Tg(i,e){return i.x-e.x}function Ag(i,e){const t=Rg(i,e);if(!t)return e;const n=Uc(t,i);return ri(n,n.next),ri(t,t.next)}function Rg(i,e){let t=e,n=-1/0,s;const r=i.x,a=i.y;do{if(a<=t.y&&a>=t.next.y&&t.next.y!==t.y){const d=t.x+(a-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=r&&d>n&&(n=d,s=t.x<t.next.x?t:t.next,d===r))return s}t=t.next}while(t!==e);if(!s)return null;const o=s,l=s.x,c=s.y;let h=1/0,u;t=s;do r>=t.x&&t.x>=l&&r!==t.x&&Ci(a<c?r:n,a,l,c,a<c?n:r,a,t.x,t.y)&&(u=Math.abs(a-t.y)/(r-t.x),ms(t,i)&&(u<h||u===h&&(t.x>s.x||t.x===s.x&&Pg(s,t)))&&(s=t,h=u)),t=t.next;while(t!==o);return s}function Pg(i,e){return yt(i.prev,i,e.prev)<0&&yt(e.next,i,i.next)<0}function Cg(i,e,t,n){let s=i;do s.z===0&&(s.z=Ha(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Lg(s)}function Lg(i){let e,t,n,s,r,a,o,l,c=1;do{for(t=i,i=null,r=null,a=0;t;){for(a++,n=t,o=0,e=0;e<c&&(o++,n=n.nextZ,!!n);e++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||t.z<=n.z)?(s=t,t=t.nextZ,o--):(s=n,n=n.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;t=n}r.nextZ=null,c*=2}while(a>1);return i}function Ha(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function Dg(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function Ci(i,e,t,n,s,r,a,o){return(s-a)*(e-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(n-o)}function Ig(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!Ug(i,e)&&(ms(i,e)&&ms(e,i)&&Ng(i,e)&&(yt(i.prev,i,e.prev)||yt(i,e.prev,e))||mr(i,e)&&yt(i.prev,i,i.next)>0&&yt(e.prev,e,e.next)>0)}function yt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function mr(i,e){return i.x===e.x&&i.y===e.y}function Ic(i,e,t,n){const s=js(yt(i,e,t)),r=js(yt(i,e,n)),a=js(yt(t,n,i)),o=js(yt(t,n,e));return!!(s!==r&&a!==o||s===0&&Ys(i,t,e)||r===0&&Ys(i,n,e)||a===0&&Ys(t,i,n)||o===0&&Ys(t,e,n))}function Ys(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function js(i){return i>0?1:i<0?-1:0}function Ug(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&Ic(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function ms(i,e){return yt(i.prev,i,i.next)<0?yt(i,e,i.next)>=0&&yt(i,i.prev,e)>=0:yt(i,e,i.prev)<0||yt(i,i.next,e)<0}function Ng(i,e){let t=i,n=!1;const s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Uc(i,e){const t=new Va(i.i,i.x,i.y),n=new Va(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function Sl(i,e,t,n){const s=new Va(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function gs(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Va(i,e,t){this.i=i,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function kg(i,e,t,n){let s=0;for(let r=e,a=t-n;r<t;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}class os{static area(e){const t=e.length;let n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return os.area(e)<0}static triangulateShape(e,t){const n=[],s=[],r=[];wl(e),El(n,e);let a=e.length;t.forEach(wl);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,El(n,t[l]);const o=yg.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function wl(i){const e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function El(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}class Vn extends Dt{constructor(e=new ci([new fe(.5,.5),new fe(-.5,.5),new fe(-.5,-.5),new fe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const n=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){const c=e[o];a(c)}this.setAttribute("position",new at(s,3)),this.setAttribute("uv",new at(r,2)),this.computeVertexNormals();function a(o){const l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1;let d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,m=t.bevelSize!==void 0?t.bevelSize:f-.1,_=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3;const p=t.extrudePath,A=t.UVGenerator!==void 0?t.UVGenerator:Fg;let M,x=!1,N,C,P,L;p&&(M=p.getSpacedPoints(h),x=!0,d=!1,N=p.computeFrenetFrames(h,!1),C=new T,P=new T,L=new T),d||(g=0,f=0,m=0,_=0);const S=o.extractPoints(c);let y=S.shape;const R=S.holes;if(!os.isClockWise(y)){y=y.reverse();for(let J=0,ae=R.length;J<ae;J++){const E=R[J];os.isClockWise(E)&&(R[J]=E.reverse())}}const B=os.triangulateShape(y,R),W=y;for(let J=0,ae=R.length;J<ae;J++){const E=R[J];y=y.concat(E)}function q(J,ae,E){return ae||console.error("THREE.ExtrudeGeometry: vec does not exist"),J.clone().addScaledVector(ae,E)}const H=y.length,Q=B.length;function G(J,ae,E){let re,Z,he;const te=J.x-ae.x,Me=J.y-ae.y,pe=E.x-J.x,w=E.y-J.y,v=te*te+Me*Me,O=te*w-Me*pe;if(Math.abs(O)>Number.EPSILON){const I=Math.sqrt(v),ne=Math.sqrt(pe*pe+w*w),$=ae.x-Me/I,Ie=ae.y+te/I,_e=E.x-w/ne,Ee=E.y+pe/ne,Ae=((_e-$)*w-(Ee-Ie)*pe)/(te*w-Me*pe);re=$+te*Ae-J.x,Z=Ie+Me*Ae-J.y;const K=re*re+Z*Z;if(K<=2)return new fe(re,Z);he=Math.sqrt(K/2)}else{let I=!1;te>Number.EPSILON?pe>Number.EPSILON&&(I=!0):te<-Number.EPSILON?pe<-Number.EPSILON&&(I=!0):Math.sign(Me)===Math.sign(w)&&(I=!0),I?(re=-Me,Z=te,he=Math.sqrt(v)):(re=te,Z=Me,he=Math.sqrt(v/2))}return new fe(re/he,Z/he)}const ee=[];for(let J=0,ae=W.length,E=ae-1,re=J+1;J<ae;J++,E++,re++)E===ae&&(E=0),re===ae&&(re=0),ee[J]=G(W[J],W[E],W[re]);const ce=[];let ue,Ne=ee.concat();for(let J=0,ae=R.length;J<ae;J++){const E=R[J];ue=[];for(let re=0,Z=E.length,he=Z-1,te=re+1;re<Z;re++,he++,te++)he===Z&&(he=0),te===Z&&(te=0),ue[re]=G(E[re],E[he],E[te]);ce.push(ue),Ne=Ne.concat(ue)}for(let J=0;J<g;J++){const ae=J/g,E=f*Math.cos(ae*Math.PI/2),re=m*Math.sin(ae*Math.PI/2)+_;for(let Z=0,he=W.length;Z<he;Z++){const te=q(W[Z],ee[Z],re);oe(te.x,te.y,-E)}for(let Z=0,he=R.length;Z<he;Z++){const te=R[Z];ue=ce[Z];for(let Me=0,pe=te.length;Me<pe;Me++){const w=q(te[Me],ue[Me],re);oe(w.x,w.y,-E)}}}const qe=m+_;for(let J=0;J<H;J++){const ae=d?q(y[J],Ne[J],qe):y[J];x?(P.copy(N.normals[0]).multiplyScalar(ae.x),C.copy(N.binormals[0]).multiplyScalar(ae.y),L.copy(M[0]).add(P).add(C),oe(L.x,L.y,L.z)):oe(ae.x,ae.y,0)}for(let J=1;J<=h;J++)for(let ae=0;ae<H;ae++){const E=d?q(y[ae],Ne[ae],qe):y[ae];x?(P.copy(N.normals[J]).multiplyScalar(E.x),C.copy(N.binormals[J]).multiplyScalar(E.y),L.copy(M[J]).add(P).add(C),oe(L.x,L.y,L.z)):oe(E.x,E.y,u/h*J)}for(let J=g-1;J>=0;J--){const ae=J/g,E=f*Math.cos(ae*Math.PI/2),re=m*Math.sin(ae*Math.PI/2)+_;for(let Z=0,he=W.length;Z<he;Z++){const te=q(W[Z],ee[Z],re);oe(te.x,te.y,u+E)}for(let Z=0,he=R.length;Z<he;Z++){const te=R[Z];ue=ce[Z];for(let Me=0,pe=te.length;Me<pe;Me++){const w=q(te[Me],ue[Me],re);x?oe(w.x,w.y+M[h-1].y,M[h-1].x+E):oe(w.x,w.y,u+E)}}}Y(),le();function Y(){const J=s.length/3;if(d){let ae=0,E=H*ae;for(let re=0;re<Q;re++){const Z=B[re];be(Z[2]+E,Z[1]+E,Z[0]+E)}ae=h+g*2,E=H*ae;for(let re=0;re<Q;re++){const Z=B[re];be(Z[0]+E,Z[1]+E,Z[2]+E)}}else{for(let ae=0;ae<Q;ae++){const E=B[ae];be(E[2],E[1],E[0])}for(let ae=0;ae<Q;ae++){const E=B[ae];be(E[0]+H*h,E[1]+H*h,E[2]+H*h)}}n.addGroup(J,s.length/3-J,0)}function le(){const J=s.length/3;let ae=0;ye(W,ae),ae+=W.length;for(let E=0,re=R.length;E<re;E++){const Z=R[E];ye(Z,ae),ae+=Z.length}n.addGroup(J,s.length/3-J,1)}function ye(J,ae){let E=J.length;for(;--E>=0;){const re=E;let Z=E-1;Z<0&&(Z=J.length-1);for(let he=0,te=h+g*2;he<te;he++){const Me=H*he,pe=H*(he+1),w=ae+re+Me,v=ae+Z+Me,O=ae+Z+pe,I=ae+re+pe;Ce(w,v,O,I)}}}function oe(J,ae,E){l.push(J),l.push(ae),l.push(E)}function be(J,ae,E){ke(J),ke(ae),ke(E);const re=s.length/3,Z=A.generateTopUV(n,s,re-3,re-2,re-1);We(Z[0]),We(Z[1]),We(Z[2])}function Ce(J,ae,E,re){ke(J),ke(ae),ke(re),ke(ae),ke(E),ke(re);const Z=s.length/3,he=A.generateSideWallUV(n,s,Z-6,Z-3,Z-2,Z-1);We(he[0]),We(he[1]),We(he[3]),We(he[1]),We(he[2]),We(he[3])}function ke(J){s.push(l[J*3+0]),s.push(l[J*3+1]),s.push(l[J*3+2])}function We(J){r.push(J.x),r.push(J.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Og(t,n,e)}static fromJSON(e,t){const n=[];for(let r=0,a=e.shapes.length;r<a;r++){const o=t[e.shapes[r]];n.push(o)}const s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new lr[s.type]().fromJSON(s)),new Vn(n,e.options)}}const Fg={generateTopUV:function(i,e,t,n,s){const r=e[t*3],a=e[t*3+1],o=e[n*3],l=e[n*3+1],c=e[s*3],h=e[s*3+1];return[new fe(r,a),new fe(o,l),new fe(c,h)]},generateSideWallUV:function(i,e,t,n,s,r){const a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[n*3],h=e[n*3+1],u=e[n*3+2],d=e[s*3],f=e[s*3+1],m=e[s*3+2],_=e[r*3],g=e[r*3+1],p=e[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new fe(a,1-l),new fe(c,1-u),new fe(d,1-m),new fe(_,1-p)]:[new fe(o,1-l),new fe(h,1-u),new fe(f,1-m),new fe(g,1-p)]}};function Og(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class cr extends Dt{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);const o=[],l=[],c=[],h=[];let u=e;const d=(t-e)/s,f=new T,m=new fe;for(let _=0;_<=s;_++){for(let g=0;g<=n;g++){const p=r+g/n*a;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),m.x=(f.x/t+1)/2,m.y=(f.y/t+1)/2,h.push(m.x,m.y)}u+=d}for(let _=0;_<s;_++){const g=_*(n+1);for(let p=0;p<n;p++){const A=p+g,M=A,x=A+n+1,N=A+n+2,C=A+1;o.push(M,x,C),o.push(x,N,C)}}this.setIndex(o),this.setAttribute("position",new at(l,3)),this.setAttribute("normal",new at(c,3)),this.setAttribute("uv",new at(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new cr(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Xi extends Dt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new T,d=new T,f=[],m=[],_=[],g=[];for(let p=0;p<=n;p++){const A=[],M=p/n;let x=0;p===0&&a===0?x=.5/t:p===n&&l===Math.PI&&(x=-.5/t);for(let N=0;N<=t;N++){const C=N/t;u.x=-e*Math.cos(s+C*r)*Math.sin(a+M*o),u.y=e*Math.cos(a+M*o),u.z=e*Math.sin(s+C*r)*Math.sin(a+M*o),m.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),g.push(C+x,1-M),A.push(c++)}h.push(A)}for(let p=0;p<n;p++)for(let A=0;A<t;A++){const M=h[p][A+1],x=h[p][A],N=h[p+1][A],C=h[p+1][A+1];(p!==0||a>0)&&f.push(M,x,C),(p!==n-1||l<Math.PI)&&f.push(x,N,C)}this.setIndex(f),this.setAttribute("position",new at(m,3)),this.setAttribute("normal",new at(_,3)),this.setAttribute("uv",new at(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Xi(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class ai extends Dt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);const a=[],o=[],l=[],c=[],h=new T,u=new T,d=new T;for(let f=0;f<=n;f++)for(let m=0;m<=s;m++){const _=m/s*r,g=f/n*Math.PI*2;u.x=(e+t*Math.cos(g))*Math.cos(_),u.y=(e+t*Math.cos(g))*Math.sin(_),u.z=t*Math.sin(g),o.push(u.x,u.y,u.z),h.x=e*Math.cos(_),h.y=e*Math.sin(_),d.subVectors(u,h).normalize(),l.push(d.x,d.y,d.z),c.push(m/s),c.push(f/n)}for(let f=1;f<=n;f++)for(let m=1;m<=s;m++){const _=(s+1)*f+m-1,g=(s+1)*(f-1)+m-1,p=(s+1)*(f-1)+m,A=(s+1)*f+m;a.push(_,g,A),a.push(g,p,A)}this.setIndex(a),this.setAttribute("position",new at(o,3)),this.setAttribute("normal",new at(l,3)),this.setAttribute("uv",new at(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ai(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class Nt extends Dt{constructor(e=new Cc(new T(-1,-1,0),new T(-1,1,0),new T(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};const a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new T,l=new T,c=new fe;let h=new T;const u=[],d=[],f=[],m=[];_(),this.setIndex(m),this.setAttribute("position",new at(u,3)),this.setAttribute("normal",new at(d,3)),this.setAttribute("uv",new at(f,2));function _(){for(let M=0;M<t;M++)g(M);g(r===!1?t:0),A(),p()}function g(M){h=e.getPointAt(M/t,h);const x=a.normals[M],N=a.binormals[M];for(let C=0;C<=s;C++){const P=C/s*Math.PI*2,L=Math.sin(P),S=-Math.cos(P);l.x=S*x.x+L*N.x,l.y=S*x.y+L*N.y,l.z=S*x.z+L*N.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function p(){for(let M=1;M<=t;M++)for(let x=1;x<=s;x++){const N=(s+1)*(M-1)+(x-1),C=(s+1)*M+(x-1),P=(s+1)*M+x,L=(s+1)*(M-1)+x;m.push(N,C,L),m.push(C,P,L)}}function A(){for(let M=0;M<=t;M++)for(let x=0;x<=s;x++)c.x=M/t,c.y=x/s,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new Nt(new lr[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}class et extends Vi{static get type(){return"MeshStandardMaterial"}constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new it(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new it(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=oc,this.normalScale=new fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class lo extends wt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new it(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class Bg extends lo{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(wt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new it(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Zr=new ft,Tl=new T,Al=new T;class Nc{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new fe(512,512),this.map=null,this.mapPass=null,this.matrix=new ft,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new io,this._frameExtents=new fe(1,1),this._viewportCount=1,this._viewports=[new dt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;Tl.setFromMatrixPosition(e.matrixWorld),t.position.copy(Tl),Al.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Al),t.updateMatrixWorld(),Zr.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Zr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Zr)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Rl=new ft,Qi=new T,$r=new T;class zg extends Nc{constructor(){super(new qt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new fe(4,2),this._viewportCount=6,this._viewports=[new dt(2,1,1,1),new dt(0,1,1,1),new dt(3,1,1,1),new dt(1,1,1,1),new dt(3,0,1,1),new dt(1,0,1,1)],this._cubeDirections=[new T(1,0,0),new T(-1,0,0),new T(0,0,1),new T(0,0,-1),new T(0,1,0),new T(0,-1,0)],this._cubeUps=[new T(0,1,0),new T(0,1,0),new T(0,1,0),new T(0,1,0),new T(0,0,1),new T(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Qi.setFromMatrixPosition(e.matrixWorld),n.position.copy(Qi),$r.copy(n.position),$r.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt($r),n.updateMatrixWorld(),s.makeTranslation(-Qi.x,-Qi.y,-Qi.z),Rl.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Rl)}}class kc extends lo{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new zg}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class Gg extends Nc{constructor(){super(new xc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Ks extends lo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(wt.DEFAULT_UP),this.updateMatrix(),this.target=new wt,this.shadow=new Gg}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const Pl=new ft;class Cl{constructor(e,t,n=0,s=1/0){this.ray=new fr(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new no,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Pl.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Pl),this}intersectObject(e,t=!0,n=[]){return Wa(e,this,n,t),n.sort(Ll),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Wa(e[s],this,n,t);return n.sort(Ll),n}}function Ll(i,e){return i.distance-e.distance}function Wa(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let a=0,o=r.length;a<o;a++)Wa(r[a],e,t,!0)}}class Dl{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(Rt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class Hg extends lg{constructor(e=10,t=10,n=4473924,s=8947848){n=new it(n),s=new it(s);const r=t/2,a=e/t,o=e/2,l=[],c=[];for(let d=0,f=0,m=-o;d<=t;d++,m+=a){l.push(-o,0,m,o,0,m),l.push(m,0,-o,m,0,o);const _=d===r?n:s;_.toArray(c,f),f+=3,_.toArray(c,f),f+=3,_.toArray(c,f),f+=3,_.toArray(c,f),f+=3}const h=new Dt;h.setAttribute("position",new at(l,3)),h.setAttribute("color",new at(c,3));const u=new Tc({vertexColors:!0,toneMapped:!1});super(h,u),this.type="GridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}}class Vg extends oi{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ya}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ya);const Wg={tank:"Mixing Tank & Liners",hood:"Protective Hood & Safety",rotor:"Rotor & Mixing Tools",drive:"Drive & Transmission",discharge:"Discharge & Hydraulics"},Xg={tank:"Tangki Pencampur & Pelapis Aus",hood:"Tudung Pelindung & Keselamatan",rotor:"Rotor & Alat Pencampur",drive:"Penggerak & Transmisi",discharge:"Pembuangan & Hidraulik"};function Il(i,e){return e==="id"?Xg[i]:Wg[i]}const Pt=[{id:"tank_frame",calloutNumber:1,name:"Mixing Tank & Box Frame",manualRef:"Sec. 3.2, 4.3.1 · Fig. 25, Fig. 26 #2, Fig. 60 #1",category:"tank",summary:"Stationary steel-sheet ring trough with a completely flat floor for fast, residue-free discharge, integrated onto a welded central box-girder cradle with sloped underside aprons.",specs:[{label:"Model",value:"TEKA THZ 4500 A"},{label:"Max Filling",value:"4,500 L (~7,200 kg)"},{label:"Concrete Output",value:"3.0 m³ / batch"},{label:"Pan Diameter",value:"3,460 mm"},{label:"Dry Weight",value:"~10,300 kg"}],maintenance:["Keep the outer-wall Nameplate clean and legible; operating without a nameplate is prohibited.","Retighten visible M6–M30 grade 8.8+ structural bolts to torque spec (M20 = 280 Nm, M24 = 480 Nm).","Wash out concrete residue daily and leave the discharge gate open after shift end."],safetyNote:'Switch main isolator to "0" and lock out before entering the pan or servicing underside components.',explodeOffset:[0,0,0],pinAnchor:[-1.45,1.22,.96],cameraPose:{pos:[-3.4,2.25,3.5],target:[0,1.15,0]}},{id:"wear_floor",calloutNumber:2,name:"Floor Wear Liner Segments",manualRef:"Sec. 10.1.7, 10.1.7.2 · Fig. 52, Fig. 53 #3–4",category:"tank",summary:"Replaceable segmental floor wear tiles made of chill-cast iron or Hardox steel, fastened by countersunk bolts with raised wear ridges flanking the discharge opening.",specs:[{label:"Material",value:"Chill-Cast Iron / Hardox"},{label:"Fastening",value:"Countersunk bolts & nuts"},{label:"Wear Limit",value:"Bolt heads flush w/ surface"},{label:"Paddle Gap",value:"1–2 mm parallel"}],maintenance:['Check every working day for spalling or worn countersunk screw heads (Fig. 52 "Schleißgrenze").',"Replace immediately once wear plates wear flush with countersunk screw heads.","Start disassembly and re-alignment on either side of the discharge slide."],safetyNote:"Never operate with loose or proud floor liner segments—paddles can snag and shatter.",explodeOffset:[0,.25,0],pinAnchor:[-.95,.94,.62],cameraPose:{pos:[1.1,2.85,2.3],target:[-.2,.95,.2]},requiresOpenHood:!0},{id:"wear_walls",calloutNumber:3,name:"Outer & Inner Wall Wear Liners",manualRef:"Sec. 10.1.7.1, 10.1.7.3 · Fig. 53 #1–2",category:"tank",summary:"Curved replaceable abrasion liners protecting both the outer cylindrical pan shell (bolted segments) and the central rotor core cylinder (tack-welded steel arcs).",specs:[{label:"Outer Wall",value:"16 bolted cast/steel arcs"},{label:"Inner Core",value:"8 tack-welded steel arcs"},{label:"Scraper Gap",value:"1–2 mm wall clearance"}],maintenance:["Inspect daily for wear-through and verify zero step offset at vertical joints.","Outer segments: unbolt through the exterior pan wall and install flush.","Inner segments: grind off tack welds, clamp flush to central ring, and re-tack."],safetyNote:"Eliminate any edge offset between adjacent wall liners before running wall scrapers.",explodeOffset:[0,.45,0],pinAnchor:[1.54,1.24,.68],cameraPose:{pos:[-1.4,2.75,2.2],target:[.4,1.15,.1]},requiresOpenHood:!0},{id:"hood_fixed",calloutNumber:4,name:"Fixed Protective Hood & Water Ring",manualRef:"Sec. 4.3.2, 13.1, 13.3 · Fig. 26 #6, Fig. 65, Fig. 69",category:"hood",summary:"Stationary dust-tight conical steel hood with an unobstructed flat top deck, flanged aggregate/venting collars, and internal circular water dosing ring pipe with 12 brass spray nozzles.",specs:[{label:"Profile",value:"Dust-tight conical frustum"},{label:"Top Collars",value:"Flanged inlet & dust vent"},{label:"Water Dosing",value:"Internal ring + 12 nozzles"}],maintenance:["Connect site fresh-water supply using a flexible hose section to isolate vibration.","Inspect water nozzles regularly for scale buildup to maintain uniform batch wetting.","Keep dust venting collar and optional filter air bag unobstructed."],safetyNote:"Never open hood flaps while hot steam injection or high-pressure cleaning is active.",explodeOffset:[0,.85,0],pinAnchor:[-.88,1.88,-.82],cameraPose:{pos:[-3.1,2.65,-2.5],target:[-.2,1.65,-.2]}},{id:"folding_segment",calloutNumber:5,name:"Folding Segment, Winch & Interlock",manualRef:"Sec. 2.12.1, 2.13.1 · Fig. 19–21, Fig. 26 #3",category:"hood",summary:"Chord-hinged gullwing cleaning & service cover lifted via a side-mounted manual winch, secured open by a steel safety chain, and monitored by an electrical safety cutoff switch.",specs:[{label:"Lifting Aid",value:"Side winch + safety chain"},{label:"Perimeter Lock",value:"Quick fasteners & brackets"},{label:"Safety Circuit",value:"Interlock trips motor >3°"}],maintenance:["Test the safety interlock switch weekly—opening the cover must immediately trip the drive.","Clean hardened cement dust from chord hinges and toggle latches, then grease pins.","Press the control-panel acknowledgement button after closing before restarting."],safetyNote:"DANGER: Always hook the safety chain into the retaining lug when opened to prevent hood drop!",explodeOffset:[0,1,.25],pinAnchor:[-.42,1.8,1.52],cameraPose:{pos:[-2.2,2.45,3.1],target:[-.1,1.65,.5]}},{id:"inspection_flap",calloutNumber:6,name:"Inspection Flap & Protective Grille",manualRef:"Sec. 2.13.2 · Fig. 22, Fig. 26 #4",category:"hood",summary:"Flush hinged sight hatch on the conical hood slope allowing safe visual observation of the mix through a permanently bolted steel wire-mesh protective grille.",specs:[{label:"Safety Guard",value:"Bolted steel wire-mesh"},{label:"Mount",value:"Flush on folding hood slope"},{label:"Operator PPE",value:"Safety goggles required"}],maintenance:["Verify all four protective-grille mounting bolts are tight prior to each shift.","Keep hatch gasket and hinge pin clean of mortar buildup."],safetyNote:"CAUTION: Never unbolt the wire-mesh grille or poke rods through it during mixer operation!",explodeOffset:[0,1.12,.4],pinAnchor:[.68,1.77,1.42],cameraPose:{pos:[1.65,2.2,2.75],target:[.62,1.72,1.3]}},{id:"rotor_hub",calloutNumber:7,name:"Central Rotor & Spring Positioning",manualRef:"Sec. 4.3.4, 7.7.1, 10.1.1, 13.4 · Fig. 42, 48, 50, 70",category:"rotor",summary:"Heavy fabricated central rotor turret housing the 210 mm preload helical coil springs, adjusting rings, bronze arm bushings, progressive central grease reservoir, and conical dust cover.",specs:[{label:"Spring Preload",value:"210 mm coil length"},{label:"Arm Bearings",value:"Greased bushings + seals"},{label:"Lubrication",value:"Every 50 h (KP 2 K-30)"},{label:"Central Lube",value:"Progressive pump (Fig. 70)"}],maintenance:["Lubricate arm bearings every 50 operating hours with KP 2 K-30 lithium grease.","Regrease the contact lip of the conical rotor cover and inspect its rubber dust seal.","Replace arm bearing bushings and scraper seal rings whenever arms are pulled."],safetyNote:"Back off spring preload screws gradually before extracting plug bolts or top mixing arms.",explodeOffset:[0,.7,0],pinAnchor:[0,1.44,0],cameraPose:{pos:[.5,2.85,2.15],target:[0,1.22,0]},requiresOpenHood:!0},{id:"mixing_arms",calloutNumber:8,name:"Spring-Mounted Mixing Arms & Sleeves",manualRef:"Sec. 7.7.1, 10.1.1–10.1.3, 10.1.7.5 · Fig. 48, 49, 55",category:"rotor",summary:"Seven staggered swept two-piece forged arms (horizontal top arm + bolted lower shank) sweeping every annular track, shielded against aggregate abrasion by amber PUR wear sleeves.",specs:[{label:"Layout",value:"7 staggered radial zones"},{label:"Splice Joint",value:"Bolted clamp + backing plate"},{label:"Run-In Torque",value:"Retighten after first 5 h"},{label:"Shank Guard",value:"Contoured PUR wear sleeve"}],maintenance:["CRITICAL: Retighten top-to-bottom arm clamp bolts after the first 5 operating hours.","Set vertical arm posture via adjustment screw #4 and radial track via plug bolts #3.","Press replacement PUR wear sleeves over the lower shank and lock rear retainers."],safetyNote:"Unchecked bolt relaxation after initial 5-hour run-in risks paddle impact with floor plates.",explodeOffset:[0,.6,0],pinAnchor:[-.88,1.24,.35],cameraPose:{pos:[-1.4,2.65,2.05],target:[-.35,1.15,.1]},requiresOpenHood:!0},{id:"mixing_paddles",calloutNumber:9,name:"Hard-Cast Mixing Paddles",manualRef:"Sec. 4.3.4, 7.7.1, 10.1.6 · Fig. 26 #1, Fig. 42 #2, Fig. 51",category:"rotor",summary:"Concave chill-cast W4 / carbide-coated plow blades mounted with T-head bolts and a water-soaked intermediate paper bedding pad at alternating angles to generate intense 3D flow.",specs:[{label:"Alloy",value:"Hard Cast W4 / Carbide opt."},{label:"Floor Gap",value:"1–2 mm parallel clearance"},{label:"Fasteners",value:"T-head bolts + paper layer"}],maintenance:["Inspect all paddles daily for wear or edge cracking; replace worn blades promptly.","Place a water-soaked intermediate paper pad between arm foot and new paddle.","Adjust slotted holes to 1–2 mm floor gap and retighten nuts after 5 operating hours."],safetyNote:"Jog/rotate rotor after adjustment with discharge gate both closed and open to verify clearance.",explodeOffset:[0,.45,0],pinAnchor:[.82,1,.68],cameraPose:{pos:[1.5,2.35,1.95],target:[.45,1,.35]},requiresOpenHood:!0},{id:"wall_scrapers",calloutNumber:10,name:"Outer & Inner Wall Scrapers",manualRef:"Sec. 7.7.1, 10.1.2 · Fig. 43, Fig. 48 #1",category:"rotor",summary:"Swept outer boomerang scraper arm and inner core scraper blade that wipe mortar clean from vertical wall liners and direct batch material into the discharge stream.",specs:[{label:"Outer Wall Gap",value:"1–2 mm across 360° sweep"},{label:"Inner Wall Gap",value:"1–2 mm from core liner"},{label:"Check Interval",value:"Daily visual & gap check"}],maintenance:["Set 1–2 mm clearance at multiple rotor azimuths to account for minor shell tolerances.","Check daily for blade wear and retighten slotted mounting clamps."],safetyNote:"Lock out main power switch before entering or reaching into the trough to adjust scrapers.",explodeOffset:[0,.55,0],pinAnchor:[1.38,1.15,-.62],cameraPose:{pos:[2,2.55,1.65],target:[.75,1.1,-.25]},requiresOpenHood:!0},{id:"drive_motor",calloutNumber:11,name:"Main Drive Motor (110 kW)",manualRef:"Sec. 4.3.3, 4.3.3.1, 7.2 · Fig. 26 #9, Fig. 27 #1, Fig. 38",category:"drive",summary:"Full-scale horizontally foot-mounted 110 kW IEC 315M/L TEFC electric motor on a cantilevered steel saddle beside the pan, protected by series DIN 44081/44082 PTC winding thermistors.",specs:[{label:"Rated Power",value:"110 kW (THZ 4500 A)"},{label:"Thermal Sensor",value:"PTC DIN 44081 (≤2.5 V DC)"},{label:"Bearing Grease",value:"KP 2 K-30 lithium soap"}],maintenance:["Verify motor rotational direction against the yellow arrow decal before commissioning.","Never apply external voltage (>2.5 V test limit) across PTC thermistor leads.","Keep stator cooling fins clean and mask electrical enclosures prior to washdown."],safetyNote:"After an emergency stop under load, discharge partial concrete via hand pump before restarting.",explodeOffset:[-.75,-.1,0],pinAnchor:[-2.14,.72,.32],cameraPose:{pos:[-3.25,.95,2.05],target:[-2.05,.64,0]},requiresUnderside:!1},{id:"fluid_coupling",calloutNumber:12,name:"Voith Turbo Coupling & Speed Sensor",manualRef:"Sec. 2.13.5, 4.3.3.3–4 · Fig. 27 #2–3, Fig. 28",category:"drive",summary:"Optional Voith TVV / TVVS hydrodynamic fluid coupling with stepped annular delay chamber for shock-free soft start under full 4,500 L load, fitted with fusible plugs and inductive speed sensor.",specs:[{label:"Model Type",value:"Voith TVV / TVVS Hydrodynamic"},{label:"Delay Chamber",value:"Stepped annular soft-start"},{label:"Safety Devices",value:"Fusible plugs + inductive sensor"}],maintenance:["Verify inductive speed/thermal sensor gap so slip or overheating trips the controller.","Inspect perforated coupling guard and check Voith oil fill / fusible plugs per schedule."],safetyNote:"Never run the drive train with the fluid coupling protective bellhousing removed.",explodeOffset:[-.42,-.15,0],pinAnchor:[-1.52,.64,.22],cameraPose:{pos:[-2.05,.38,1.45],target:[-1.52,.64,0]},requiresUnderside:!0},{id:"cardan_shaft",calloutNumber:13,name:"Cardan Shaft & Swing-Out Guard",manualRef:"Sec. 2.13.4, 4.3.3.2, 10.3 · Fig. 24, Fig. 26 #10, Fig. 27 #4–5",category:"drive",summary:"Double universal-joint driveshaft transmitting torque from the motor/turbo coupling to the central gearbox input pinion inside a sheet-metal box with a hinged bottom grease door.",specs:[{label:"Joint Type",value:"Double U-joint + slip spline"},{label:"Protection",value:"Folded box w/ swing bottom"},{label:"Lubrication",value:"Every 50 h (KP 2 K-30)"}],maintenance:["Isolate and lock out power, then swing open the hinged bottom plate of the guard box.","Grease both U-joint cross nipples every 50 operating hours with KP 2 K-30 grease.","Latch and bolt the bottom cover tightly before restoring power."],safetyNote:"DANGER: High-speed rotating shaft—never open or run with the bottom guard unlatched!",explodeOffset:[-.18,-.25,0],pinAnchor:[-.86,.64,.14],cameraPose:{pos:[-1.25,.24,1.65],target:[-.86,.62,0]},requiresUnderside:!0},{id:"transmission",calloutNumber:14,name:"Central Transmission, Vent & Dipstick",manualRef:"Sec. 7.5, 7.6, 10.2.1–2 · Fig. 26 #11, 40, 41, 60–61",category:"drive",summary:"Compact central bevel-planetary gearbox mounted inside the circular underside frame bay, featuring input cooling fan, permanent brass vent nozzle, drain plug, and side-routed oil dipstick.",specs:[{label:"Oil Volume",value:"67 litres (THZ 4500 A)"},{label:"Oil Grade",value:"CLP 220 / SAE 85W-90"},{label:"Oil Changes",value:"100 h first, then 1,500 h"},{label:"Level Check",value:"Daily via side dipstick"}],maintenance:["BEFORE START-UP: Remove rubber cap on brass vent nozzle (Fig. 40) and open 2 turns permanently!","Check oil level daily at standstill via the side-accessible oil dipstick (Fig. 60 #7).","Change 67 L oil and filter at 100 h and every 1,500 h; never mix oil grades or flush."],safetyNote:"Allow gearbox oil to cool before draining; keep venting nozzle permanently open in service.",explodeOffset:[0,-.38,0],pinAnchor:[0,.52,.25],cameraPose:{pos:[.45,.22,-1.65],target:[.05,.58,-.1]},requiresUnderside:!0},{id:"discharge_slide",calloutNumber:15,name:"Rotary Discharge Slide & Swivel Drive",manualRef:"Sec. 4.3.5, 7.7.2–3, 10.2.5 · Fig. 26 #8, 44–46, 54, 64",category:"discharge",summary:"Flush pivot-centred floor gate in the outer-wall corner of the trough: closed, its hard cast-iron lid sits exactly level with the floor liners; opening, a vertical hydraulic swivel drive swings it straight out through a low slot in the pan wall into the discharge protector.",specs:[{label:"Stroke Angle",value:"0° closed · 30°–120° open"},{label:"Lid Height",value:"Flush with floor liner (Sec. 7.7.3)"},{label:"M24 Clamp Torque",value:"510 Nm (SW 36, Sec. 7.7.3)"},{label:"Swivel Lube",value:"Daily grease (KP 2 K-30)"}],maintenance:["Grease the discharge swivel drive daily via its copper lubrication line.","Bleed air via the two top brass vent screws (Fig. 64 #1) after oil changes.","Level gate flush with floor plates using bottom A/F 12 screws; torque M24 nuts to 510 Nm."],safetyNote:"DANGER: Severe shearing/crushing hazard—lock out main switch before adjusting gate or seals.",explodeOffset:[.3,.35,.45],pinAnchor:[.97,.95,1.08],cameraPose:{pos:[1.45,2.95,3],target:[.95,.9,1.1]},requiresOpenHood:!0},{id:"discharge_protector",calloutNumber:16,name:"Discharge Protector & Limit Switches",manualRef:"Sec. 2.13.3, 7.3, 7.7.2 · Fig. 23, Fig. 26 #7, 39, 44–45",category:"discharge",summary:"Compact D-shaped steel guard enclosing the outward swing arc of the rotary discharge slide, housing the discharge ring collar and 3 adjustable limit switches (Closed, Partial, Open).",specs:[{label:"Position Sensors",value:"Closed · Partial · Full Open"},{label:"Partial Range",value:"Stepless 30°–120° bracket"},{label:"Function Check",value:"Weekly switch test"}],maintenance:["Set limit switches so the gate decelerates cleanly without striking mechanical stops.","Verify Closed, Partial, and Open switch signals weekly at the plant control desk."],safetyNote:"Operating the mixer without the discharge protector mounted is strictly forbidden!",explodeOffset:[.45,-.3,.75],pinAnchor:[1.06,.97,1.99],cameraPose:{pos:[2.6,1.35,3.7],target:[.95,.78,1.65]}},{id:"hydraulics_integrated",calloutNumber:17,name:"PTO Gear Pump, Filter & Manual Pump",manualRef:"Sec. 4.3.5, 9.3, 10.2.2–4 · Fig. 47, 60–63",category:"discharge",summary:"Standard THZ 4500 A shared-oil hydraulic circuit: gearbox-driven gear pump, canister suction filter, 100 bar Cetop solenoid valve + PRV, and emergency manual hand pump with lever.",specs:[{label:"System Pressure",value:"100 bar (125 bar max)"},{label:"Gauge Port",value:'G ¼" on valve baseplate'},{label:"Power-Loss Open",value:"Hold coil pin + pump lever"}],maintenance:["Verify 100 bar operating pressure every 200 hours; regulate at the brass PRV screw.","Replace canister filter element & seals (Fig. 62) at 100 h and every 1,500 h.","Emergency discharge (Fig. 47): depress solenoid override pin while pumping hand lever."],safetyNote:"Relieve hydraulic pressure and let oil cool before unscrewing the filter housing cover.",explodeOffset:[.25,-.25,-.3],pinAnchor:[.2,.58,-.68],cameraPose:{pos:[.85,.25,-1.65],target:[.2,.58,-.62]},requiresUnderside:!0},{id:"separate_hydraulic_unit",calloutNumber:18,name:"Separate Hydraulic Unit (Fig. 68 Opt.)",manualRef:"Sec. 4.3.5, 13.2 · Fig. 26 #12, Fig. 67–68",category:"discharge",summary:"Optional independent hydraulic power unit tucked under the pan overhang on an L-bracket (#3): oil reservoir with sight glass (#8), upright electric pump motor (#4), return filter + clog indicator (#6, #9), Cetop valve (#10), PRV (#11), 0–160 bar gauge (#2), and hand pump (#12).",specs:[{label:"Fluid Spec",value:"HLP 68 / HLP 100 oil"},{label:"Service Interval",value:"100 h first, then 1,500 h"},{label:"Pump Layout",value:"Vertical TEFC motor on tank"},{label:"Gauges",value:"0–160 bar dial + sight glass"}],maintenance:["Inspect front oil-level sight glass (#8) daily and check green filter clog indicator (#9).","Keep side blind screw plug (#5) permanently closed.","Change HLP 68/100 hydraulic oil at 100 operating hours, then every 1,500 hours."],safetyNote:"Inspect twin high-pressure hoses (#1) regularly for abrasion, leaks, or fitting damage.",explodeOffset:[0,-.25,.55],pinAnchor:[-.26,.54,.92],cameraPose:{pos:[-.45,.38,1.95],target:[-.26,.52,.77]},requiresUnderside:!0}],qg={tank_frame:{name:"Tangki Pencampur & Rangka Kotak",manualRef:"Bag. 3.2, 4.3.1 · Gbr. 25, Gbr. 26 #2, Gbr. 60 #1",summary:"Palung cincin pelat baja stasioner dengan lantai datar sepenuhnya untuk pembuangan cepat tanpa sisa, terintegrasi pada dudukan gelagar kotak pusat las dengan pelindung miring di bagian bawah.",specs:[{label:"Model",value:"TEKA THZ 4500 A"},{label:"Pengisian Maks.",value:"4.500 L (~7.200 kg)"},{label:"Keluaran Beton",value:"3,0 m³ / batch"},{label:"Diameter Panci",value:"3.460 mm"},{label:"Berat Kering",value:"~10.300 kg"}],maintenance:["Jaga pelat nama (Nameplate) pada dinding luar tetap bersih dan terbaca; pengoperasian tanpa pelat nama dilarang.","Kencangkan kembali baut struktural M6–M30 kelas 8.8+ yang terlihat sesuai torsi spesifikasi (M20 = 280 Nm, M24 = 480 Nm).","Bilas sisa beton setiap hari dan biarkan pintu pembuangan terbuka setelah giliran kerja berakhir."],safetyNote:'Putar sakelar pemutus utama ke posisi "0" dan lakukan penguncian (LOTO) sebelum memasuki panci atau menyervis komponen bagian bawah.'},wear_floor:{name:"Segmen Pelapis Aus Lantai",manualRef:"Bag. 10.1.7, 10.1.7.2 · Gbr. 52, Gbr. 53 #3–4",summary:"Ubin pelapis aus lantai tersegmentasi yang dapat diganti dari besi cor dingin (chill-cast) atau baja Hardox, dipasang dengan baut kepala benam dan bibir aus menonjol di sisi bukaan pembuangan.",specs:[{label:"Material",value:"Besi Cor Dingin / Hardox"},{label:"Pengikatan",value:"Baut kepala benam & mur"},{label:"Batas Aus",value:"Kepala baut rata permukaan"},{label:"Celah Sudu",value:"1–2 mm sejajar"}],maintenance:['Periksa setiap hari kerja terhadap pengelupasan atau kepala sekrup benam yang aus (Gbr. 52 "Schleißgrenze").',"Segera ganti begitu pelat aus terkikis rata dengan kepala sekrup benam.","Mulai pembongkaran dan penyetelan ulang dari kedua sisi pintu geser pembuangan."],safetyNote:"Jangan pernah mengoperasikan mesin dengan segmen pelapis lantai yang longgar atau menonjol—sudu dapat tersangkut dan pecah."},wear_walls:{name:"Pelapis Aus Dinding Luar & Dalam",manualRef:"Bag. 10.1.7.1, 10.1.7.3 · Gbr. 53 #1–2",summary:"Pelapis abrasi lengkung yang dapat diganti untuk melindungi dinding silinder luar panci (segmen berbaut) dan silinder inti rotor pusat (busur baja las titik).",specs:[{label:"Dinding Luar",value:"16 busur cor/baja berbaut"},{label:"Inti Dalam",value:"8 busur baja las titik"},{label:"Celah Pengerik",value:"Jarak dinding 1–2 mm"}],maintenance:["Periksa setiap hari terhadap keausan tembus dan pastikan tidak ada undakan pada sambungan vertikal.","Segmen luar: lepas baut dari dinding luar panci dan pasang rata.","Segmen dalam: gerinda las titik lama, jepit rata ke cincin pusat, lalu las titik kembali."],safetyNote:"Hilangkan setiap perbedaan ketinggian tepi antar pelapis dinding sebelum menjalankan pengerik dinding."},hood_fixed:{name:"Tudung Pelindung Tetap & Cincin Air",manualRef:"Bag. 4.3.2, 13.1, 13.3 · Gbr. 26 #6, Gbr. 65, Gbr. 69",summary:"Tudung baja kerucut kedap debu stasioner dengan dek atas datar tanpa halangan, leher flensa pemasukan agregat/ventilasi, serta pipa cincin dosis air melingkar di bagian dalam dengan 12 nosel semprot kuningan.",specs:[{label:"Profil",value:"Kerucut terpancung kedap debu"},{label:"Leher Atas",value:"Inlet flensa & ventilasi debu"},{label:"Dosis Air",value:"Cincin internal + 12 nosel"}],maintenance:["Sambungkan pasokan air bersih lokasi menggunakan selang fleksibel untuk meredam getaran.","Periksa nosel air secara berkala terhadap kerak agar pembasahan adonan tetap merata.","Jaga leher ventilasi debu dan kantong filter udara opsional bebas dari sumbatan."],safetyNote:"Jangan pernah membuka penutup tudung saat injeksi uap panas atau pembersihan bertekanan tinggi sedang aktif."},folding_segment:{name:"Segmen Lipat, Derek & Interlock",manualRef:"Bag. 2.12.1, 2.13.1 · Gbr. 19–21, Gbr. 26 #3",summary:"Penutup pembersihan dan servis berengsel tipe gullwing yang diangkat melalui derek tangan di sisi samping, diamankan dalam posisi terbuka dengan rantai pengaman baja, dan dipantau oleh sakelar pemutus keselamatan listrik.",specs:[{label:"Alat Angkat",value:"Derek samping + rantai pengaman"},{label:"Kunci Keliling",value:"Pengunci cepat & braket"},{label:"Sirkuit Aman",value:"Interlock memutus motor >3°"}],maintenance:["Uji sakelar interlock keselamatan setiap minggu—membuka penutup harus langsung memutus daya penggerak.","Bersihkan debu semen yang mengeras dari engsel dan kait pengunci, lalu lumasi pinnya.","Tekan tombol konfirmasi pada panel kontrol setelah menutup sebelum menyalakan kembali."],safetyNote:"BAHAYA: Selalu kaitkan rantai pengaman ke kuping penahan saat dibuka untuk mencegah tudung terjatuh!"},inspection_flap:{name:"Palka Inspeksi & Kisi Pelindung",manualRef:"Bag. 2.13.2 · Gbr. 22, Gbr. 26 #4",summary:"Palka pengamat berengsel rata pada lereng kerucut tudung yang memungkinkan pengamatan visual adonan secara aman melalui kisi pelindung kawat baja yang dibaut permanen.",specs:[{label:"Pelindung Aman",value:"Kisi kawat baja berbaut"},{label:"Pemasangan",value:"Rata pada lereng tudung lipat"},{label:"APD Operator",value:"Wajib kacamata pelindung"}],maintenance:["Pastikan keempat baut pemasangan kisi pelindung kencang sebelum setiap giliran kerja.","Jaga gasket palka dan pin engsel bersih dari tumpukan mortar."],safetyNote:"PERHATIAN: Jangan pernah melepas baut kisi kawat pelindung atau memasukkan batang ke dalamnya saat mixer beroperasi!"},rotor_hub:{name:"Rotor Pusat & Pengaturan Pegas",manualRef:"Bag. 4.3.4, 7.7.1, 10.1.1, 13.4 · Gbr. 42, 48, 50, 70",summary:"Menara rotor pusat fabrikasi berat yang menampung pegas koil prabeban 210 mm, cincin penyetel, bushing bantalan lengan perunggu, reservoir gemuk pusat progresif, dan penutup debu kerucut.",specs:[{label:"Prabeban Pegas",value:"Panjang koil 210 mm"},{label:"Bantalan Lengan",value:"Bushing berpelumas + segel"},{label:"Pelumasan",value:"Setiap 50 jam (KP 2 K-30)"},{label:"Pelumas Pusat",value:"Pompa progresif (Gbr. 70)"}],maintenance:["Lumasi bantalan lengan setiap 50 jam operasi dengan gemuk litium KP 2 K-30.","Lumasi ulang bibir kontak penutup rotor kerucut dan periksa segel debu karetnya.","Ganti bushing bantalan lengan dan cincin segel pengerik setiap kali lengan dilepas."],safetyNote:"Kendurkan sekrup prabeban pegas secara bertahap sebelum mencabut baut pasak atau lengan pencampur atas."},mixing_arms:{name:"Lengan Pencampur Berpegas & Selongsong",manualRef:"Bag. 7.7.1, 10.1.1–10.1.3, 10.1.7.5 · Gbr. 48, 49, 55",summary:"Tujuh lengan tempa dua bagian bersusun (lengan atas horizontal + tangkai bawah berbaut) yang menyapu seluruh jalur melingkar, dilindungi dari abrasi agregat oleh selongsong aus PUR berwarna kuning amber.",specs:[{label:"Tata Letak",value:"7 zona radial bersusun"},{label:"Sambungan",value:"Klem berbaut + pelat penahan"},{label:"Torsi Awal",value:"Kencangkan ulang setelah 5 jam"},{label:"Pelindung Tangkai",value:"Selongsong aus PUR berkontur"}],maintenance:["KRITIS: Kencangkan kembali baut klem lengan atas-ke-bawah setelah 5 jam operasi pertama.","Setel posisi vertikal lengan melalui sekrup penyetel #4 dan jalur radial melalui baut pasak #3.","Tekan selongsong aus PUR pengganti pada tangkai bawah dan kunci penahan belakang."],safetyNote:"Kelonggaran baut yang tidak diperiksa setelah 5 jam operasi awal berisiko menyebabkan benturan sudu dengan pelat lantai."},mixing_paddles:{name:"Sudu Pencampur Cor Keras",manualRef:"Bag. 4.3.4, 7.7.1, 10.1.6 · Gbr. 26 #1, Gbr. 42 #2, Gbr. 51",summary:"Bilah bajak cekung cor dingin W4 / berlapis karbida yang dipasang dengan baut kepala-T dan bantalan kertas perantara basah pada sudut berselang-seling untuk menghasilkan aliran 3D intensif.",specs:[{label:"Paduan",value:"Cor Keras W4 / Opsi Karbida"},{label:"Celah Lantai",value:"Jarak sejajar 1–2 mm"},{label:"Pengikat",value:"Baut kepala-T + lapisan kertas"}],maintenance:["Periksa semua sudu setiap hari terhadap keausan atau retak tepi; segera ganti bilah yang aus.","Pasang bantalan kertas perantara yang dibasahi air di antara kaki lengan dan sudu baru.","Setel lubang slot ke celah lantai 1–2 mm dan kencangkan kembali mur setelah 5 jam operasi."],safetyNote:"Putar rotor perlahan (jog) setelah penyetelan dengan pintu pembuangan tertutup maupun terbuka untuk memastikan jarak bebas."},wall_scrapers:{name:"Pengerik Dinding Luar & Dalam",manualRef:"Bag. 7.7.1, 10.1.2 · Gbr. 43, Gbr. 48 #1",summary:"Lengan pengerik luar berbentuk bumerang dan bilah pengerik inti dalam yang membersihkan mortar dari pelapis dinding vertikal serta mengarahkan adonan ke aliran pembuangan.",specs:[{label:"Celah Dinding Luar",value:"1–2 mm sepanjang sapuan 360°"},{label:"Celah Dinding Dalam",value:"1–2 mm dari pelapis inti"},{label:"Interval Cek",value:"Pemeriksaan visual & celah harian"}],maintenance:["Setel jarak bebas 1–2 mm pada beberapa sudut putar rotor untuk mengantisipasi toleransi dinding.","Periksa keausan bilah setiap hari dan kencangkan ulang klem dudukan beralur."],safetyNote:"Kunci sakelar daya utama (LOTO) sebelum memasuki atau menjangkau ke dalam palung untuk menyetel pengerik."},drive_motor:{name:"Motor Penggerak Utama (110 kW)",manualRef:"Bag. 4.3.3, 4.3.3.1, 7.2 · Gbr. 26 #9, Gbr. 27 #1, Gbr. 38",summary:"Motor listrik TEFC IEC 315M/L 110 kW dudukan kaki horizontal skala penuh pada sadel baja kantilever di samping panci, dilindungi termistor belitan PTC DIN 44081/44082 seri.",specs:[{label:"Daya Nominal",value:"110 kW (THZ 4500 A)"},{label:"Sensor Termal",value:"PTC DIN 44081 (≤2,5 V DC)"},{label:"Gemuk Bantalan",value:"Sabun litium KP 2 K-30"}],maintenance:["Pastikan arah putaran motor sesuai stiker panah kuning sebelum komisioning.","Jangan pernah memberikan tegangan eksternal (>2,5 V batas uji) pada kabel termistor PTC.","Jaga sirip pendingin stator tetap bersih dan lindungi kotak listrik sebelum pencucian."],safetyNote:"Setelah berhenti darurat saat berbeban, keluarkan sebagian beton melalui pompa tangan sebelum menyalakan ulang."},fluid_coupling:{name:"Kopling Turbo Voith & Sensor Kecepatan",manualRef:"Bag. 2.13.5, 4.3.3.3–4 · Gbr. 27 #2–3, Gbr. 28",summary:"Kopling fluida hidrodinamik opsional Voith TVV / TVVS dengan ruang tunda cincin bertingkat untuk start halus bebas hentakan pada beban penuh 4.500 L, dilengkapi sumbat lebur dan sensor kecepatan induktif.",specs:[{label:"Tipe Model",value:"Voith TVV / TVVS Hidrodinamik"},{label:"Ruang Tunda",value:"Soft-start cincin bertingkat"},{label:"Perangkat Aman",value:"Sumbat lebur + sensor induktif"}],maintenance:["Pastikan celah sensor kecepatan/termal induktif tepat agar selip atau panas berlebih langsung memutus kontroler.","Periksa pelindung kopling berlubang serta cek isi oli Voith dan sumbat lebur sesuai jadwal."],safetyNote:"Jangan pernah menjalankan rangkaian penggerak saat rumah pelindung kopling fluida dilepas."},cardan_shaft:{name:"Poros Kardan & Pelindung Ayun",manualRef:"Bag. 2.13.4, 4.3.3.2, 10.3 · Gbr. 24, Gbr. 26 #10, Gbr. 27 #4–5",summary:"Poros penggerak sambungan universal ganda (double U-joint) yang menyalurkan torsi dari motor/kopling turbo ke pinion masukan girboks pusat di dalam kotak pelat baja berpintu pelumasan bawah berengsel.",specs:[{label:"Tipe Sambungan",value:"U-joint ganda + spline geser"},{label:"Perlindungan",value:"Kotak lipat dgn pintu bawah ayun"},{label:"Pelumasan",value:"Setiap 50 jam (KP 2 K-30)"}],maintenance:["Isolasi dan kunci daya (LOTO), lalu ayunkan terbuka pelat bawah berengsel kotak pelindung.","Lumasi kedua nipel silang U-joint setiap 50 jam operasi dengan gemuk KP 2 K-30.","Kaitkan dan baut penutup bawah dengan kencang sebelum memulihkan daya."],safetyNote:"BAHAYA: Poros berputar kecepatan tinggi—jangan pernah membuka atau menjalankan mesin saat pelindung bawah tidak terkunci!"},transmission:{name:"Transmisi Pusat, Ventilasi & Dipstick",manualRef:"Bag. 7.5, 7.6, 10.2.1–2 · Gbr. 26 #11, 40, 41, 60–61",summary:"Girboks bevel-planetary pusat ringkas yang terpasang di dalam ruang rangka bawah melingkar, dilengkapi kipas pendingin masukan, nosel ventilasi kuningan permanen, sumbat kuras, dan dipstick oli di sisi samping.",specs:[{label:"Volume Oli",value:"67 liter (THZ 4500 A)"},{label:"Kelas Oli",value:"CLP 220 / SAE 85W-90"},{label:"Ganti Oli",value:"100 jam pertama, lalu tiap 1.500 jam"},{label:"Cek Level",value:"Harian melalui dipstick samping"}],maintenance:["SEBELUM START AWAL: Lepas tutup karet pada nosel ventilasi kuningan (Gbr. 40) dan buka 2 putaran secara permanen!","Periksa level oli setiap hari saat mesin diam melalui dipstick oli di sisi samping (Gbr. 60 #7).","Ganti 67 L oli dan filter pada 100 jam pertama lalu setiap 1.500 jam; jangan mencampur kelas oli atau membilas."],safetyNote:"Biarkan oli girboks mendingin sebelum dikuras; pastikan nosel ventilasi selalu terbuka saat beroperasi."},discharge_slide:{name:"Pintu Geser Putar & Penggerak Ayun",manualRef:"Bag. 4.3.5, 7.7.2–3, 10.2.5 · Gbr. 26 #8, 44–46, 54, 64",summary:"Pintu lantai berporos rata di sudut dinding luar palung: saat tertutup, tutup besi cor kerasnya sejajar sempurna dengan pelapis lantai; saat membuka, penggerak ayun hidraulik vertikal mengayunkannya keluar melalui celah rendah dinding panci ke dalam pelindung pembuangan.",specs:[{label:"Sudut Bukaan",value:"0° tertutup · 30°–120° terbuka"},{label:"Tinggi Tutup",value:"Rata pelapis lantai (Bag. 7.7.3)"},{label:"Torsi Klem M24",value:"510 Nm (SW 36, Bag. 7.7.3)"},{label:"Pelumasan Ayun",value:"Gemuk harian (KP 2 K-30)"}],maintenance:["Lumasi penggerak ayun pembuangan setiap hari melalui saluran pelumasan tembaganya.","Buang udara melalui dua sekrup ventilasi kuningan atas (Gbr. 64 #1) setelah penggantian oli.","Ratakan pintu dengan pelat lantai memakai sekrup bawah A/F 12; kencangkan mur M24 ke 510 Nm."],safetyNote:"BAHAYA: Risiko terjepit/terpotong berat—kunci sakelar utama sebelum menyetel pintu atau segel."},discharge_protector:{name:"Pelindung Pembuangan & Sakelar Batas",manualRef:"Bag. 2.13.3, 7.3, 7.7.2 · Gbr. 23, Gbr. 26 #7, 39, 44–45",summary:"Pelindung baja berbentuk huruf D yang ringkas untuk menutup busur ayunan keluar pintu geser pembuangan, menampung leher cincin pembuangan serta 3 sakelar batas yang dapat disetel (Tertutup, Sebagian, Terbuka).",specs:[{label:"Sensor Posisi",value:"Tertutup · Sebagian · Penuh"},{label:"Rentang Sebagian",value:"Braket stepless 30°–120°"},{label:"Uji Fungsi",value:"Pengujian sakelar mingguan"}],maintenance:["Setel sakelar batas agar pintu melambat halus tanpa membentur stopper mekanis.","Verifikasi sinyal sakelar Tertutup, Sebagian, dan Terbuka setiap minggu di meja kontrol pabrik."],safetyNote:"Mengoperasikan mixer tanpa pelindung pembuangan terpasang dilarang keras!"},hydraulics_integrated:{name:"Pompa Roda Gigi PTO, Filter & Pompa Manual",manualRef:"Bag. 4.3.5, 9.3, 10.2.2–4 · Gbr. 47, 60–63",summary:"Sirkuit hidraulik oli bersama standar THZ 4500 A: pompa roda gigi penggerak girboks, filter isap tabung, katup solenoida Cetop 100 bar + katup pelepas tekanan (PRV), serta pompa tangan darurat bertuas.",specs:[{label:"Tekanan Sistem",value:"100 bar (maks. 125 bar)"},{label:"Port Manometer",value:'G ¼" pada pelat dasar katup'},{label:"Buka Saat Mati Listrik",value:"Tahan pin koil + pompa tuas"}],maintenance:["Pastikan tekanan kerja 100 bar setiap 200 jam; atur pada sekrup PRV kuningan.","Ganti elemen filter tabung & segel (Gbr. 62) pada 100 jam pertama lalu tiap 1.500 jam.","Pembuangan darurat (Gbr. 47): tekan pin override solenoida sambil memompa tuas tangan."],safetyNote:"Bebaskan tekanan hidraulik dan biarkan oli dingin sebelum membuka tutup rumah filter."},separate_hydraulic_unit:{name:"Unit Hidraulik Terpisah (Opsi Gbr. 68)",manualRef:"Bag. 4.3.5, 13.2 · Gbr. 26 #12, Gbr. 67–68",summary:"Unit tenaga hidraulik independen opsional yang terpasang di bawah overhang panci pada braket-L (#3): tangki oli dengan kaca pengamat (#8), motor pompa listrik vertikal (#4), filter balik + indikator sumbat (#6, #9), katup Cetop (#10), PRV (#11), manometer 0–160 bar (#2), dan pompa tangan (#12).",specs:[{label:"Spesifikasi Fluida",value:"Oli HLP 68 / HLP 100"},{label:"Interval Servis",value:"100 jam pertama, lalu 1.500 jam"},{label:"Tata Letak Pompa",value:"Motor TEFC vertikal di atas tangki"},{label:"Indikator",value:"Manometer 0–160 bar + kaca intip"}],maintenance:["Periksa kaca pengamat level oli depan (#8) setiap hari dan cek indikator sumbat filter hijau (#9).","Biarkan sumbat sekrup buta samping (#5) tertutup secara permanen.","Ganti oli hidraulik HLP 68/100 pada 100 jam operasi pertama, lalu setiap 1.500 jam."],safetyNote:"Periksa selang tekanan tinggi ganda (#1) secara rutin terhadap abrasi, kebocoran, atau kerusakan fitting."}};function es(i,e){if(e==="en")return i;const t=qg[i.id];return t?{...i,name:t.name,manualRef:t.manualRef,summary:t.summary,specs:t.specs,maintenance:t.maintenance,safetyNote:t.safetyNote}:i}function co(i,e,t,n,s){const r=document.createElement("canvas");r.width=i,r.height=i;const a=r.getContext("2d"),o=a.createImageData(i,i);let l=1337;const c=()=>(l=l*16807%2147483647,(l-1)/2147483646);for(let h=0;h<i;h++)for(let u=0;u<i;u++){const d=(c()-.5)*s,f=(h*i+u)*4;o.data[f]=Math.min(255,Math.max(0,e+d)),o.data[f+1]=Math.min(255,Math.max(0,t+d)),o.data[f+2]=Math.min(255,Math.max(0,n+d)),o.data[f+3]=255}return a.putImageData(o,0,0),r}function Jr(i=128,e=42,t=3){const n=co(i,128,128,128,e),s=new jt(n);return s.wrapS=Yt,s.wrapT=Yt,s.repeat.set(t,t),s}function Yg(){const i=co(256,62,67,74,24),e=i.getContext("2d");e.strokeStyle="rgba(135, 145, 158, 0.22)",e.lineWidth=2;for(let n=0;n<28;n++){e.beginPath();const s=8+n*9;e.moveTo(0,s),e.quadraticCurveTo(128,s+(n%2===0?4:-4),256,s),e.stroke()}const t=new jt(i);return t.wrapS=Yt,t.wrapT=Yt,t.repeat.set(2,2),t.colorSpace=xt,t}function jg(){const i=document.createElement("canvas");i.width=256,i.height=256;const e=i.getContext("2d");e.fillStyle="#d85c1b",e.fillRect(0,0,256,256),e.globalCompositeOperation="destination-out";const t=24;for(let s=12;s<256;s+=t){const r=Math.floor(s/t)%2===0?0:t/2;for(let a=12;a<256;a+=t)e.beginPath(),e.arc((a+r)%256,s,7,0,Math.PI*2),e.fill()}const n=new jt(i);return n.wrapS=Yt,n.wrapT=Yt,n.repeat.set(4,2),n.colorSpace=xt,n}function Kg(){const i=document.createElement("canvas");i.width=256,i.height=256;const e=i.getContext("2d");e.clearRect(0,0,256,256),e.strokeStyle="#d4dbe3",e.lineWidth=8;const t=32;for(let s=0;s<=256;s+=t)e.beginPath(),e.moveTo(s,0),e.lineTo(s,256),e.stroke();for(let s=0;s<=256;s+=t)e.beginPath(),e.moveTo(0,s),e.lineTo(256,s),e.stroke();const n=new jt(i);return n.wrapS=Yt,n.wrapT=Yt,n.repeat.set(3,2),n.colorSpace=xt,n}function Zg(){const i=document.createElement("canvas");i.width=512,i.height=128;const e=i.getContext("2d");e.clearRect(0,0,512,128),e.fillStyle="#e86118",e.fillRect(8,18,186,92),e.fillStyle="#ffffff",e.font="900 56px sans-serif",e.fillText("Teka",28,84),e.fillStyle="#1e293b",e.fillRect(202,34,294,60),e.fillStyle="#f8fafc",e.font="700 34px monospace",e.fillText("THZ 4500 A",224,76);const t=new jt(i);return t.colorSpace=xt,t}function $g(){const i=document.createElement("canvas");i.width=256,i.height=96;const e=i.getContext("2d");e.fillStyle="#0f3b6e",e.fillRect(0,0,256,96),e.strokeStyle="#cbd5e1",e.lineWidth=4,e.strokeRect(4,4,248,88),e.fillStyle="#ffffff",e.font="bold 28px sans-serif",e.fillText("VOITH",18,42),e.fillStyle="#93c5fd",e.font="bold 18px monospace",e.fillText("TVVS TURBO",18,72);const t=new jt(i);return t.colorSpace=xt,t}function Jg(){const i=document.createElement("canvas");i.width=128,i.height=256;const e=i.getContext("2d");e.fillStyle="#1e293b",e.fillRect(0,0,128,256),e.fillStyle="#e2e8f0",e.fillRect(22,16,84,224),e.fillStyle="#d97706",e.fillRect(34,68,60,168),e.fillStyle="#dc2626",e.fillRect(22,46,84,5),e.fillStyle="#16a34a",e.fillRect(22,180,84,5),e.fillStyle="#0f172a",e.font="bold 18px monospace",e.fillText("MAX",38,40),e.fillText("MIN",38,206);const t=new jt(i);return t.colorSpace=xt,t}function Qg(){const i=document.createElement("canvas");i.width=256,i.height=256;const e=i.getContext("2d");e.fillStyle="#eab308",e.fillRect(0,0,256,256),e.strokeStyle="#111827",e.lineWidth=10,e.strokeRect(8,8,240,240),e.fillStyle="#111827",e.fillRect(20,22,216,44),e.fillStyle="#fef08a",e.font="bold 22px sans-serif",e.textAlign="center",e.fillText("EMERGENCY STOP",128,52),e.fillStyle="#111827",e.font="bold 20px monospace",e.fillText("MAIN LOCKOUT: 0",128,222);const t=new jt(i);return t.colorSpace=xt,t}function e0(){const i=document.createElement("canvas");i.width=512,i.height=280;const e=i.getContext("2d");e.fillStyle="#181c22",e.fillRect(0,0,512,280),e.strokeStyle="#c8d0d8",e.lineWidth=6,e.strokeRect(8,8,496,264),e.fillStyle="#e25c16",e.fillRect(14,14,484,52),e.fillStyle="#ffffff",e.font="bold 30px sans-serif",e.fillText("TEKA  MASCHINENBAU GmbH",28,50),e.fillStyle="#dce3eb",e.font="bold 20px monospace",e.fillText("TYPE: THZ 4500 A",28,98),e.fillText("CE",435,98),e.font="16px monospace",e.fillStyle="#adb8c4",["Factory No:  16745        Order No: T114 797","Max Fill:    4,500 L      Concrete: 3.0 m3","Drive Power: 110 kW       Trans.Oil: 67 L CLP 220","Hydr. Press: 100 bar      Mass: ~10,300 kg","67480 Edenkoben · Rhineland-Palatinate · Germany"].forEach((s,r)=>{e.fillText(s,28,134+r*28)});const n=new jt(i);return n.colorSpace=xt,n}function Ul(i){const e=document.createElement("canvas");e.width=256,e.height=256;const t=e.getContext("2d");t.fillStyle="#f59e0b",t.fillRect(0,0,256,256),t.strokeStyle="#111827",t.lineWidth=10,t.strokeRect(8,8,240,240),t.beginPath(),t.moveTo(128,34),t.lineTo(212,178),t.lineTo(44,178),t.closePath(),t.fillStyle="#fbbf24",t.fill(),t.lineWidth=10,t.strokeStyle="#111827",t.stroke(),t.fillStyle="#111827",t.font="bold 82px sans-serif",t.textAlign="center",t.fillText("!",128,158),t.fillStyle="#111827",t.font="bold 22px sans-serif",t.fillText(i,128,224);const n=new jt(e);return n.colorSpace=xt,n}function t0(){const i=document.createElement("canvas");i.width=256,i.height=128;const e=i.getContext("2d");e.fillStyle="#eab308",e.fillRect(0,0,256,128),e.strokeStyle="#111827",e.lineWidth=6,e.strokeRect(4,4,248,120),e.fillStyle="#111827",e.beginPath(),e.moveTo(36,48),e.lineTo(165,48),e.lineTo(165,24),e.lineTo(222,64),e.lineTo(165,104),e.lineTo(165,80),e.lineTo(36,80),e.closePath(),e.fill();const t=new jt(i);return t.colorSpace=xt,t}function n0(){const i=document.createElement("canvas");i.width=256,i.height=256;const e=i.getContext("2d");e.fillStyle="#f8fafc",e.beginPath(),e.arc(128,128,122,0,Math.PI*2),e.fill(),e.lineWidth=10,e.strokeStyle="#334155",e.stroke(),e.lineWidth=14,e.strokeStyle="#22c55e",e.beginPath(),e.arc(128,128,96,Math.PI*.75,Math.PI*1.65),e.stroke(),e.strokeStyle="#ef4444",e.beginPath(),e.arc(128,128,96,Math.PI*1.65,Math.PI*2.15),e.stroke(),e.strokeStyle="#0f172a",e.lineWidth=4;for(let s=0;s<=8;s++){const r=Math.PI*.75+s/8*Math.PI*1.4;e.beginPath(),e.moveTo(128+Math.cos(r)*82,128+Math.sin(r)*82),e.lineTo(128+Math.cos(r)*105,128+Math.sin(r)*105),e.stroke()}const t=Math.PI*1.6;e.strokeStyle="#dc2626",e.lineWidth=6,e.beginPath(),e.moveTo(128,128),e.lineTo(128+Math.cos(t)*88,128+Math.sin(t)*88),e.stroke(),e.fillStyle="#0f172a",e.beginPath(),e.arc(128,128,12,0,Math.PI*2),e.fill(),e.fillStyle="#0f172a",e.font="bold 26px monospace",e.textAlign="center",e.fillText("100 bar",128,186);const n=new jt(i);return n.colorSpace=xt,n}function i0(){const i=co(256,110,114,112,42),e=i.getContext("2d");let t=42;const n=()=>(t=t*16807%2147483647,(t-1)/2147483646);for(let r=0;r<200;r++){const a=n()*256,o=n()*256,l=1.5+n()*4.5;e.fillStyle=n()>.5?"rgba(70,74,78,0.65)":"rgba(155,158,154,0.55)",e.beginPath(),e.arc(a,o,l,0,Math.PI*2),e.fill()}const s=new jt(i);return s.wrapS=Yt,s.wrapT=Yt,s.repeat.set(6,6),s.colorSpace=xt,s}function s0(){const i=Jr(128,18,4),e=Jr(128,52,5),t=Jr(128,80,6);return{bodyMain:new et({color:12765649,metalness:.28,roughness:.44,bumpMap:i,bumpScale:.0018}),tekaOrange:new et({color:14703126,metalness:.24,roughness:.4,bumpMap:i,bumpScale:.002}),tekaGrey:new et({color:10134446,metalness:.34,roughness:.46,bumpMap:i,bumpScale:.0018}),anthracite:new et({color:2896700,metalness:.45,roughness:.52,bumpMap:i,bumpScale:.003}),structuralBeam:new et({color:3884111,metalness:.52,roughness:.48}),hardCastIron:new et({color:3948872,metalness:.72,roughness:.58,bumpMap:e,bumpScale:.006,side:Mt}),wornFloorIron:new et({map:Yg(),metalness:.76,roughness:.48,bumpMap:e,bumpScale:.005,side:Mt}),machinedSteel:new et({color:12766164,metalness:.88,roughness:.24}),castAluminum:new et({color:11187390,metalness:.78,roughness:.34}),brass:new et({color:13935671,metalness:.85,roughness:.28}),copper:new et({color:12742213,metalness:.82,roughness:.32}),purAmber:new et({color:14320661,metalness:.08,roughness:.46}),tanPaper:new et({color:14071944,metalness:.02,roughness:.9}),rubberBlack:new et({color:1448221,metalness:.05,roughness:.85}),motorBlue:new et({color:1789321,metalness:.45,roughness:.36,bumpMap:i,bumpScale:.002}),safetyYellow:new et({color:15381256,metalness:.2,roughness:.38}),safetyRed:new et({color:14427686,metalness:.22,roughness:.4}),safetyGreen:new et({color:1483594,metalness:.2,roughness:.4}),perforatedGuard:new et({map:jg(),transparent:!0,alphaTest:.35,metalness:.4,roughness:.45,side:Mt}),wireMesh:new et({map:Kg(),transparent:!0,alphaTest:.35,metalness:.75,roughness:.35,side:Mt}),tekaLogo:new et({map:Zg(),transparent:!0,alphaTest:.2,metalness:.15,roughness:.35}),voithLabel:new et({map:$g(),metalness:.2,roughness:.35}),oilSightGauge:new et({map:Jg(),roughness:.25,metalness:.1}),eStopPanel:new et({map:Qg(),roughness:.35,metalness:.12}),nameplate:new et({map:e0(),metalness:.55,roughness:.35}),warningCrush:new et({map:Ul("CRUSH RISK"),roughness:.35,metalness:.1}),warningRotor:new et({map:Ul("LOCKOUT FIRST"),roughness:.35,metalness:.1}),rotationArrow:new et({map:t0(),roughness:.35,metalness:.15}),pressureGaugeDial:new et({map:n0(),roughness:.25,metalness:.1}),concreteMix:new et({map:i0(),bumpMap:t,bumpScale:.018,roughness:.65,metalness:.08}),hydraulicHose:new et({color:1975081,metalness:.15,roughness:.72}),sightGlass:new et({color:14285213,transparent:!0,opacity:.52,roughness:.14,metalness:.12}),xrayGhost:new et({color:8246268,transparent:!0,opacity:.16,roughness:.2,metalness:.1,depthWrite:!1,side:Mt})}}function r0(i,e){e==="teka_modern"?(i.bodyMain.color.setHex(12765649),i.tekaGrey.color.setHex(10134446),i.tekaOrange.color.setHex(14703126)):e==="teka_classic"?(i.bodyMain.color.setHex(14244632),i.tekaGrey.color.setHex(8160656),i.tekaOrange.color.setHex(14703126)):e==="plant_blue"&&(i.bodyMain.color.setHex(2448537),i.tekaGrey.color.setHex(7240587),i.tekaOrange.color.setHex(14703126))}function a0(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new Dt;let c=0;for(let h=0;h<i.length;++h){const u=i[h];let d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const f in u.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(u.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const f in u.morphAttributes){if(!s.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[f]===void 0&&(a[f]=[]),a[f].push(u.morphAttributes[f])}if(e){let f;if(t)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(t){let h=0;const u=[];for(let d=0;d<i.length;++d){const f=i[d].index;for(let m=0;m<f.count;++m)u.push(f.getX(m)+h);h+=i[d].attributes.position.count}l.setIndex(u)}for(const h in r){const u=Nl(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(const h in a){const u=a[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){const f=[];for(let _=0;_<a[h].length;++_)f.push(a[h][_][d]);const m=Nl(f);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(m)}}return l}function Nl(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){const h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}const a=new e(r),o=new Jt(a,t,n);let l=0;for(let c=0;c<i.length;++c){const h=i[c];if(h.isInterleavedBufferAttribute){const u=l/t;for(let d=0,f=h.count;d<f;d++)for(let m=0;m<t;m++){const _=h.getComponent(d,m);o.setComponent(d+u,m,_)}}else a.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}const on={boxFrameBottom:.44,boxFrameTop:.86,floorSteelBottom:.86,floorSteelTop:.888,wearFloorTop:.912,tankOuterRadius:1.73,tankInnerRadius:1.71,coreInnerRadius:.635,coreOuterRadius:.66,coreTopY:1.215,tankRimY:1.5,hoodCollarY:1.56,hoodTopY:1.92,hoodTopRadius:1.32,pivotAngle:62*Math.PI/180,pivotX:1.7*Math.cos(62*Math.PI/180),pivotZ:1.7*Math.sin(62*Math.PI/180),gateRMin:.06,gateRMax:.74,gatePStart:62*Math.PI/180+190*Math.PI/180,gateMaxOpenDeg:85,protectorRadius:.8};function Ni(i,e){return[on.pivotX+i*Math.cos(e),on.pivotZ+i*Math.sin(e)]}function Xa(i,e,t){let s=e;for(let r=e;r<e+Math.PI*2;r+=.004){const[a,o]=Ni(i,r);if(Math.hypot(a,o)>t){let l=s,c=r;for(let h=0;h<30;h++){const u=(l+c)*.5,[d,f]=Ni(i,u);Math.hypot(d,f)>t?c=u:l=u}return(l+c)*.5}s=r}return e+Math.PI}function gr(i,e){let t=e-i;for(;t>Math.PI;)t-=Math.PI*2;for(;t<-Math.PI;)t+=Math.PI*2;return t}function ls(i,e=on.gateRMin,t=on.gateRMax,n=on.gatePStart,s=28){const r=Xa(t,n,i),a=Xa(e,n,i),o=[];for(let g=0;g<=8;g++)o.push(Ni(e,a+g/8*(n-a)));for(let g=1;g<=6;g++)o.push(Ni(e+g/6*(t-e),n));for(let g=1;g<=s;g++)o.push(Ni(t,n+g/s*(r-n)));const[l,c]=o[o.length-1],[h,u]=o[0],d=Math.atan2(c,l),f=Math.atan2(u,h),m=gr(d,f),_=[...o];for(let g=1;g<s;g++){const p=d+g/s*m;_.push([Math.cos(p)*i,Math.sin(p)*i])}return{points:_,notchPath:o,betaA:d,betaB:f}}function Fc(i,e,t){let n=!1;for(let s=0,r=t.length-1;s<t.length;r=s++){const[a,o]=t[s],[l,c]=t[r];o>e!=c>e&&i<(l-a)*(e-o)/(c-o)+a&&(n=!n)}return n}function Zs(i,e,t,n=0,s=0){const r=new ci;i.forEach(([o,l],c)=>{const h=o-n,u=-(l-s);c===0?r.moveTo(h,u):r.lineTo(h,u)}),r.closePath();const a=new Vn(r,{depth:e,bevelEnabled:!1});return a.rotateX(-Math.PI/2),new D(a,t)}function kl(i,e,t,n){const s=ls(i),r=new ci,a=gr(s.betaA,s.betaB),o=a>0?a-Math.PI*2:a+Math.PI*2,l=120;for(let u=0;u<=l;u++){const d=s.betaA+u/l*o,f=Math.cos(d)*i,m=Math.sin(d)*i;u===0?r.moveTo(f,-m):r.lineTo(f,-m)}for(let u=1;u<s.notchPath.length-1;u++){const[d,f]=s.notchPath[u];r.lineTo(d,-f)}r.closePath();const c=new Ga;c.absarc(0,0,e,0,Math.PI*2,!0),r.holes.push(c);const h=new Vn(r,{depth:t,bevelEnabled:!1,curveSegments:64});return h.rotateX(-Math.PI/2),new D(h,n)}function o0(){const i=on,e=Math.atan2(i.pivotZ,i.pivotX);let t=1/0,n=-1/0;const s=24;for(let a=0;a<=s;a++){const o=i.gateRMin+a/s*(i.gateRMax-i.gateRMin),l=Xa(o,i.gatePStart,1.69);for(let c=0;c<=24;c++){const h=i.gatePStart+c/24*(l-i.gatePStart);for(let u=0;u<=i.gateMaxOpenDeg;u+=1){const[d,f]=Ni(o,h+u*Math.PI/180),m=Math.hypot(d,f);if(m>=1.68&&m<=1.8){const _=e+gr(e,Math.atan2(f,d));t=Math.min(t,_),n=Math.max(n,_)}}}}const r=1.5*Math.PI/180;return{betaMin:t-r,betaMax:n+r}}function l0(i,e,t){const n=(e+t)*.5,s=gr(n,i);return Math.abs(s)<=(t-e)*.5}function pt(i,e,t=!1){i.userData.partId=e,i.traverse(n=>{n.userData.partId=e,t&&(n.userData.skipSelectionHighlight=!0),n.isMesh&&(n.castShadow=!0,n.receiveShadow=!0)})}function c0(i,e){const t=i.index?i.toNonIndexed():i.clone();t.applyMatrix4(e),t.getAttribute("normal")||t.computeVertexNormals();const n=t.getAttribute("position");t.getAttribute("uv")||t.setAttribute("uv",new Jt(new Float32Array(n.count*2),2));for(const s of Object.keys(t.attributes))s!=="position"&&s!=="normal"&&s!=="uv"&&t.deleteAttribute(s);return t}function vt(i,e=!1){var o;i.updateMatrixWorld(!0);const t=i.matrixWorld.clone().invert(),n=new Map,s=new Map;let r=1;const a=[];i.traverse(l=>{if(!l.isMesh)return;const c=l;if(c.userData.dynamicMesh||Array.isArray(c.material))return;const h=c.material;let u=s.get(h);u||(u=r++,s.set(h,u));const d=c.userData.partId,f=!!c.userData.skipSelectionHighlight,m=!!c.userData.noShadow,_=`${u}|${d??""}|${f?1:0}|${m?0:1}`;let g=n.get(_);g||(g={material:h,partId:d,skipHighlight:f,castShadow:e&&!m,geos:[]},n.set(_,g));const p=t.clone().multiply(c.matrixWorld);g.geos.push(c0(c.geometry,p)),a.push(c)});for(const l of a)(o=l.parent)==null||o.remove(l),l.geometry.dispose();return n.forEach(l=>{if(l.geos.length===0)return;const c=l.geos.length===1?l.geos[0]:a0(l.geos,!1);if(!c)return;l.geos.length>1&&l.geos.forEach(u=>u.dispose());const h=new D(c,l.material);l.partId&&(h.userData.partId=l.partId),l.skipHighlight&&(h.userData.skipSelectionHighlight=!0),h.castShadow=l.castShadow,h.receiveShadow=!0,i.add(h)}),i}function Lt(i,e,t){const n=new D(new ve(i,i,e,6),t);return n.userData.noShadow=!0,n}function cs(i,e,t,n,s,r,a=0,o=Math.PI*2){const l=new Ve,h=Math.abs(o-a)>=Math.PI*2-1e-4?i:Math.max(1,i-1);for(let u=0;u<i;u++){const d=u/h,f=a+d*(o-a),m=Lt(n,s,r);m.position.set(Math.cos(f)*e,t,Math.sin(f)*e),l.add(m)}return l}function h0(i,e,t,n,s){const r=[],a=n*12;for(let c=0;c<=a;c++){const h=c/a,u=h*n*Math.PI*2,d=(h-.5)*t;r.push(new T(Math.cos(u)*i,d,Math.sin(u)*i))}const o=new Ot(r),l=new Nt(o,a,e,6,!1);return new D(l,s)}function u0(i,e,t,n,s){const r=new Ve,a=new D(new Re(i,n,t),s);a.position.y=(e-n)*.5;const o=new D(new Re(i,n,t),s);o.position.y=-.202*.5;const l=new D(new Re(i,e-n*2,n),s);return r.add(a,o,l),r}function Fl(i,e,t){const n=new Ve,s=Lt(i*1.45,e*.45,t),r=new D(new ve(i,i*1.1,e*.65,8),t);return r.position.y=e*.45,n.add(s,r),n}function d0(i,e,t,n){const s=new Ve,r=e.clone().sub(i);if(r.length()<.02)return s;const o=new ai(.018,.0045,5,10);o.scale(1.5,.85,1);const l=new Gn().setFromUnitVectors(new T(1,0,0),r.clone().normalize());for(let c=0;c<t;c++){const h=(c+.5)/t,u=i.clone().lerp(e,h),d=new D(o,n);d.position.copy(u),d.quaternion.copy(l),c%2===1&&d.rotateX(Math.PI/2),s.add(d)}return s}function hs(i,e,t,n,s,r,a=36){const o=new ci;o.moveTo(Math.cos(t)*e,Math.sin(t)*e),o.absarc(0,0,e,t,n,!1),o.lineTo(Math.cos(n)*i,Math.sin(n)*i),o.absarc(0,0,i,n,t,!0),o.closePath();const l=new Vn(o,{depth:s,bevelEnabled:!1,curveSegments:a});return l.rotateX(-Math.PI/2),new D(l,r)}function ei(i,e,t,n,s,r,a=16){const o=new ci;o.moveTo(Math.cos(t)*e,Math.sin(t)*e),o.absarc(0,0,e,t,n,!1),o.lineTo(Math.cos(n)*i,Math.sin(n)*i),o.absarc(0,0,i,n,t,!0),o.closePath();const l=new Vn(o,{depth:s,bevelEnabled:!1,curveSegments:a});return l.rotateX(-Math.PI/2),new D(l,r)}function f0(i){const e=on,t=new Ve,n=new Ve,s=new Ve,r=new Ve,a=o0(),o=.918,l=-a.betaMin,c=-a.betaMax+Math.PI*2,h=ei(e.tankInnerRadius,e.tankOuterRadius,0,Math.PI*2-1e-4,e.tankRimY-o,i.bodyMain,64);h.position.y=o;const u=ei(e.tankInnerRadius,e.tankOuterRadius,l,c,o-e.floorSteelBottom,i.bodyMain,64);u.position.y=e.floorSteelBottom,t.add(h,u);for(let E=0;E<16;E++){const re=E/16*Math.PI*2;if([e.floorSteelBottom+.16,e.floorSteelBottom+.46].forEach(Z=>{const he=Lt(.0065,.01,i.machinedSteel);he.rotation.z=Math.PI/2,he.rotation.y=re,he.position.set(Math.cos(re)*(e.tankOuterRadius+.003),Z,-Math.sin(re)*(e.tankOuterRadius+.003)),t.add(he)}),E%4===2){const Z=new D(new Re(.055,.085,.02),i.bodyMain);Z.position.set(Math.cos(re)*(e.tankOuterRadius+.032),e.tankRimY-.055,-Math.sin(re)*(e.tankOuterRadius+.032)),Z.rotation.y=re,t.add(Z)}}const d=hs(e.tankInnerRadius,e.tankOuterRadius+.046,0,Math.PI*2-1e-4,.022,i.anthracite,64);d.position.y=e.tankRimY-.018,t.add(d);const f=hs(e.tankOuterRadius-.005,e.tankOuterRadius+.038,l,c,.022,i.anthracite,64);f.position.y=e.floorSteelBottom,t.add(f);const m=ei(e.coreInnerRadius,e.coreOuterRadius,0,Math.PI*2-1e-4,e.coreTopY-e.floorSteelBottom,i.tekaGrey,40);m.position.y=e.floorSteelBottom,t.add(m);const _=kl(e.tankOuterRadius,e.coreInnerRadius,e.floorSteelTop-e.floorSteelBottom,i.anthracite);_.position.y=e.floorSteelBottom,t.add(_);const g=-.62*Math.PI,p=new D(new Tn(.52,.13),i.tekaLogo),A=e.tankOuterRadius+.005;p.position.set(Math.cos(g)*A,e.floorSteelBottom+.34,-Math.sin(g)*A),p.rotation.y=g+Math.PI/2,t.add(p);const M=.72*Math.PI,x=new D(new Re(.26,.14,.008),i.nameplate),N=e.tankOuterRadius+.005;x.position.set(Math.cos(M)*N,e.floorSteelBottom+.32,-Math.sin(M)*N),x.rotation.y=M+Math.PI/2,t.add(x);const C=-.45*Math.PI,P=new D(new Tn(.11,.11),i.warningCrush);P.position.set(Math.cos(C)*(e.tankOuterRadius+.005),e.floorSteelBottom+.34,-Math.sin(C)*(e.tankOuterRadius+.005)),P.rotation.y=C+Math.PI/2,t.add(P);const L=e.boxFrameTop-e.boxFrameBottom,S=(e.boxFrameTop+e.boxFrameBottom)/2,y=.58,R=.036,z=new D(new Re(y*2,L,R),i.bodyMain);z.position.set(0,S,y);const B=z.clone();B.position.set(0,S,-y);const W=new D(new Re(R,L,y*2),i.bodyMain);W.position.set(y,S,0);const q=new D(new Re(R,.09,y*2),i.bodyMain);q.position.set(-y,e.boxFrameTop-.045,0);const H=new D(new Re(R,L-.09,.41),i.bodyMain);H.position.set(-y,e.boxFrameBottom+(L-.09)/2,.375);const Q=H.clone();Q.position.z=-.375;const G=hs(.4,.58,0,Math.PI*2-1e-4,.02,i.tekaGrey,32);G.position.y=e.boxFrameBottom,t.add(z,B,W,q,H,Q,G,cs(12,.45,e.boxFrameBottom-.005,.008,.014,i.machinedSteel)),[.65*Math.PI,-.75*Math.PI,.18*Math.PI].forEach(E=>{const re=new D(new Re(.68,.16,.024),i.bodyMain);re.position.set(Math.cos(E)*1.18,e.floorSteelBottom-.08,-Math.sin(E)*1.18),re.rotation.y=E,t.add(re)}),[-.254,.254].forEach(E=>{const re=new D(new Re(1.94,.06,.095),i.anthracite);re.position.set(-1.55,.295,E);const Z=new D(new Re(1.16,.14,.032),i.bodyMain);Z.position.set(-1.16,.39,E),t.add(re,Z)});const ee=new D(new Re(.032,.14,.6),i.bodyMain);ee.position.set(-2.53,.33,0),t.add(ee),[[-y,-y],[y,-y],[-y,y],[y,y]].forEach(([E,re])=>{const Z=new D(new Re(.16,.024,.16),i.anthracite);Z.position.set(E,e.boxFrameBottom-.012,re),t.add(Z)}),[-y,y].forEach(E=>{const re=u0(3.1,.22,.16,.018,i.structuralBeam);re.position.set(0,e.boxFrameBottom-.13,E),n.add(re)}),n.visible=!1,pt(t,"tank_frame"),vt(t,!0),pt(n,"tank_frame",!0),vt(n,!0);const ce=e.wearFloorTop-e.floorSteelTop,ue=e.tankInnerRadius-.02,Ne=kl(ue,e.coreOuterRadius+.02,ce,i.wornFloorIron);Ne.position.y=e.floorSteelTop,s.add(Ne);const qe=ls(1.76,e.gateRMin-.02,e.gateRMax+.03,e.gatePStart-.05).points,Y=(E,re)=>Fc(E,re,qe),le=i.anthracite,ye=16,oe=e.coreOuterRadius+.02,be=1.183;for(let E=0;E<ye;E++){const re=E/ye*Math.PI*2,Z=12;for(let te=0;te<Z;te++){const Me=oe+te/Z*(ue-oe),pe=oe+(te+1)/Z*(ue-oe),w=(Me+pe)*.5,v=Math.cos(re)*w,O=Math.sin(re)*w;if(Y(v,O))continue;const I=new D(new Re(pe-Me,.0015,.007),le);I.position.set(v,e.wearFloorTop+4e-4,O),I.rotation.y=-re,I.userData.noShadow=!0,s.add(I)}const he=re+Math.PI/ye;[(oe+be)*.5,(be+ue)*.5].forEach(te=>{const Me=Math.cos(he)*te,pe=Math.sin(he)*te;if(Y(Me,pe))return;const w=new D(new ve(.013,.01,.004,10),i.machinedSteel);w.position.set(Me,e.wearFloorTop+.001,pe),w.userData.noShadow=!0,s.add(w)})}const Ce=96;for(let E=0;E<Ce;E++){const re=(E+.5)/Ce*Math.PI*2,Z=Math.cos(re)*be,he=Math.sin(re)*be;if(Y(Z,he))continue;const te=new D(new Re(.007,.0015,Math.PI*2*be/Ce),le);te.position.set(Z,e.wearFloorTop+4e-4,he),te.rotation.y=-re,te.userData.noShadow=!0,s.add(te)}pt(s,"wear_floor"),vt(s,!1);const ke=16,We=e.tankRimY-.04-e.wearFloorTop;for(let E=0;E<ke;E++){const re=E/ke*Math.PI*2+.006,Z=(E+1)/ke*Math.PI*2-.006,he=ei(e.tankInnerRadius-.018,e.tankInnerRadius-.002,re,Z,We,i.hardCastIron,10);he.position.y=e.wearFloorTop;let te=!1;for(let Me=0;Me<=8;Me++)l0(-(re+Me/8*(Z-re)),a.betaMin,a.betaMax)&&(te=!0);te&&(he.scale.y=(We-(o-e.wearFloorTop))/We,he.position.y=o),r.add(he)}const J=8,ae=e.coreTopY-.005-e.wearFloorTop;for(let E=0;E<J;E++){const re=E/J*Math.PI*2+.008,Z=(E+1)/J*Math.PI*2-.008,he=ei(e.coreOuterRadius+.002,e.coreOuterRadius+.016,re,Z,ae,i.hardCastIron,10);he.position.y=e.wearFloorTop,r.add(he)}return pt(r,"wear_walls"),vt(r,!1),{tankFrameGroup:t,supportStandGroup:n,wearFloorGroup:s,wearWallsGroup:r}}function Zn(i,e,t,n,s,r,a){const o=new Ve,l=a.clone();l.side=Mt;const c=new D(new ve(e,i,t,36,1,!0,n,s),l),h=new D(new ve(e-r,i-r,t,36,1,!0,n,s),l);return o.add(c,h),o}function Ol(i,e,t,n){const s=new ci,r=i*Math.sin(e),a=i*Math.cos(e);t?(s.moveTo(-r,-a),s.absarc(0,0,i,1.5*Math.PI-e,1.5*Math.PI+e,!1),s.lineTo(-r,-a)):(s.moveTo(r,-a),s.absarc(0,0,i,e-.5*Math.PI,1.5*Math.PI-e,!1),s.lineTo(r,-a)),s.closePath();const o=new Vn(s,{depth:.018,bevelEnabled:!1,curveSegments:36});return o.rotateX(-Math.PI/2),new D(o,n)}function p0(i){const e=on,t=e.hoodCollarY-e.tankRimY,n=e.hoodTopY-e.hoodCollarY,s=e.hoodCollarY+n/2,r=e.tankOuterRadius+.024,a=.28*Math.PI,o=-a,l=a*2,c=a,h=Math.PI*2-a*2,u=e.hoodTopRadius*Math.cos(a),d=e.hoodTopRadius*Math.sin(a),f=new Ve,m=Zn(r,r,t,c,h,.012,i.bodyMain);m.position.y=e.tankRimY+t/2;const _=Zn(r,e.hoodTopRadius,n,c,h,.012,i.bodyMain);_.position.y=s;const g=Ol(e.hoodTopRadius,a,!1,i.bodyMain);g.position.y=e.hoodTopY-.016,f.add(m,_,g);const p=new D(new ve(.25,.25,.065,24),i.tekaGrey);p.position.set(-.48,e.hoodTopY+.03,-.58);const A=new D(new ve(.29,.29,.016,24),i.anthracite);A.position.set(-.48,e.hoodTopY+.065,-.58);const M=new D(new ve(.135,.135,.075,20),i.tekaGrey);M.position.set(.48,e.hoodTopY+.034,-.6);const x=new D(new ve(.155,.155,.016,20),i.anthracite);x.position.set(.48,e.hoodTopY+.072,-.6),f.add(p,A,M,x);for(let me=0;me<8;me++){const Fe=(me+.5)/8,Je=c+Fe*h,ct=new D(new Re(.036,.088,.032),i.anthracite);ct.position.set(Math.sin(Je)*(r+.018),e.tankRimY+.02,Math.cos(Je)*(r+.018)),ct.rotation.y=Je,f.add(ct)}const N=[];for(let me=0;me<=16;me++){const Fe=.08*Math.PI+me/16*.84*Math.PI;N.push(new T(Math.cos(Fe)*1.1,e.hoodTopY-.08,-Math.sin(Fe)*1.1))}const C=new D(new Nt(new Ot(N),18,.018,8,!1),i.machinedSteel);f.add(C);for(let me=0;me<7;me++){const Fe=.12*Math.PI+me/6*.76*Math.PI,Je=new D(new ve(.01,.016,.038,8),i.brass);Je.position.set(Math.cos(Fe)*1.1,e.hoodTopY-.108,-Math.sin(Fe)*1.1),f.add(Je)}const P=new D(new ve(.02,.02,.3,10),i.machinedSteel);P.rotation.z=Math.PI/2,P.position.set(-1.24,e.hoodTopY-.08,-.28),f.add(P),pt(f,"hood_fixed"),vt(f,!0);const L=new Ve,S=d*2,y=new D(new Re(S,.026,.038),i.anthracite);y.position.set(0,e.hoodTopY+.008,u-.022),L.add(y),[-.82,-.28,.28,.82].forEach(me=>{const Fe=new D(new ve(.02,.02,.08,12),i.machinedSteel);Fe.rotation.z=Math.PI/2,Fe.position.set(me,e.hoodTopY+.012,u),L.add(Fe)});const R=new Ve;R.position.set(0,e.hoodTopY,u);const z=.13*Math.PI,B=.052*Math.PI,W=z-B,q=z+B,H=.075,Q=.21,G=n-H-Q,ee=me=>Ct.lerp(r,e.hoodTopRadius,(me-e.hoodCollarY)/n),ce=new Ve,ue=Zn(r,r,t,o,l,.012,i.bodyMain);ue.position.y=e.tankRimY+t/2;const Ne=Zn(r,ee(e.hoodCollarY+H),H,o,l,.012,i.bodyMain);Ne.position.y=e.hoodCollarY+H/2;const qe=Zn(ee(e.hoodTopY-G),e.hoodTopRadius,G,o,l,.012,i.bodyMain);qe.position.y=e.hoodTopY-G/2;const Y=Zn(ee(e.hoodCollarY+H),ee(e.hoodTopY-G),Q,o,W-o,.012,i.bodyMain);Y.position.y=e.hoodCollarY+H+Q/2;const le=Zn(ee(e.hoodCollarY+H),ee(e.hoodTopY-G),Q,q,o+l-q,.012,i.bodyMain);le.position.y=e.hoodCollarY+H+Q/2;const ye=Ol(e.hoodTopRadius,a,!0,i.bodyMain);ye.position.y=e.hoodTopY-.016;const oe=new D(new ai(r+.004,.01,6,24,l),i.rubberBlack);oe.rotation.set(Math.PI/2,0,Math.PI/2-a),oe.position.y=e.tankRimY+.004;const be=new D(new Re(S-.04,.032,.02),i.bodyMain);be.position.set(0,e.hoodTopY+.01,u+.018),[o,o+l].forEach(me=>{const Fe=new T(Math.sin(me)*e.hoodTopRadius,e.hoodTopY,Math.cos(me)*e.hoodTopRadius),Je=new T(Math.sin(me)*r,e.hoodCollarY,Math.cos(me)*r),ct=Fe.distanceTo(Je),Kt=new D(new Re(.03,ct,.03),i.anthracite);Kt.position.copy(Fe).add(Je).multiplyScalar(.5),Kt.quaternion.setFromUnitVectors(new T(0,1,0),Fe.clone().sub(Je).normalize()),ce.add(Kt)}),ce.add(ue,Ne,qe,Y,le,ye,oe,be);for(let me=0;me<4;me++){const Fe=(me+.5)/4,Je=o+Fe*l,ct=Math.sin(Je)*(r+.02),Kt=Math.cos(Je)*(r+.02),ln=new D(new Re(.036,.092,.034),i.anthracite);ln.position.set(ct,e.tankRimY+.02,Kt),ln.rotation.y=Je;const cn=new D(new ve(.007,.007,.078,6),i.machinedSteel);cn.position.set(ct*1.012,e.tankRimY+.045,Kt*1.012),ce.add(ln,cn)}const Ce=-.2*Math.PI,ke=new T(Math.sin(Ce)*(r-.14),e.hoodCollarY+.14,Math.cos(Ce)*(r-.14)),We=new D(new Re(.026,.042,.026),i.anthracite);We.position.copy(ke),ce.add(We);const J=e.hoodCollarY+H,ae=e.hoodTopY-G,E=ee(J),re=ee(ae),Z=(E+re)*.5,he=(J+ae)*.5,te=Math.hypot(E-re,ae-J),Me=2*E*Math.sin(B)+.02,pe=Math.atan2(r-e.hoodTopRadius,n),w=new Ve;w.position.set(Math.sin(z)*Z,he,Math.cos(z)*Z),w.rotation.y=z;const v=new Ve;v.rotation.x=-pe;const O=.056,I=.024,ne=Me+I*2,$=te+I*2,Ie=new D(new Re(ne,I,O),i.anthracite);Ie.position.set(0,(te+I)*.5,-.006);const _e=Ie.clone();_e.position.set(0,-(te+I)*.5,-.006);const Ee=new D(new Re(I,$,O),i.anthracite);Ee.position.set(-(Me+I)*.5,0,-.006);const Ae=Ee.clone();Ae.position.set((Me+I)*.5,0,-.006);const K=new D(new Tn(Me+.006,te+.006),i.wireMesh);K.position.z=.012,v.add(Ie,_e,Ee,Ae,K),[[-Me*.46,te*.46],[Me*.46,te*.46],[-Me*.46,-te*.46],[Me*.46,-te*.46]].forEach(([me,Fe])=>{const Je=Lt(.008,.014,i.machinedSteel);Je.rotation.x=Math.PI/2,Je.position.set(me,Fe,.022),v.add(Je)});const de=new Ve;de.position.set(0,$*.5,.023);const Le=new D(new Re(ne+.012,$+.012,.014),i.bodyMain);Le.position.set(0,-$*.5,.007);const He=new D(new Re(ne+.004,$+.004,.006),i.rubberBlack);He.position.set(0,-$*.5,.001);const De=new D(new Re(.12,.018,.028),i.anthracite);De.position.set(0,-$+.04,.024),de.add(Le,He,De),v.add(de),w.add(v),ce.add(w),pt(w,"inspection_flap");const $e=new T(0,e.hoodTopY,u),Ye=ke.clone().sub($e);ce.position.sub($e),R.add(ce),L.add(R);const tt=new T(-d+.02,e.hoodTopY+.08,u-.32),U=new D(new Re(.06,.14,.06),i.anthracite);U.position.set(tt.x,e.hoodTopY+.03,tt.z);const xe=new D(new ve(.042,.042,.065,14),i.tekaGrey);xe.rotation.z=Math.PI/2,xe.position.copy(tt);const j=new D(new Re(.012,.13,.012),i.machinedSteel);j.position.set(tt.x-.042,tt.y+.04,tt.z);const ie=tt.clone(),Se=new D(new ve(.0035,.0035,1,6),i.machinedSteel);L.add(U,xe,j,Se);const we=d0(new T(d-.16,e.hoodTopY+.3,u+.12),new T(d-.16,e.hoodTopY+.03,u-.12),8,i.machinedSteel);L.add(we);const Xe=new D(new Re(.06,.075,.05),i.tekaOrange);Xe.position.set(d-.06,e.hoodTopY+.04,u-.07);const Ue=new D(new Xi(.013,10,10),new et({color:2278750,emissive:2278750,emissiveIntensity:1.5}));return Ue.position.set(d-.06,e.hoodTopY+.088,u-.07),L.add(Xe,Ue),pt(L,"folding_segment"),pt(w,"inspection_flap"),de.traverse(me=>{me.isMesh&&(me.userData.dynamicMesh=!0)}),vt(ce,!0),Se.userData.dynamicMesh=!0,Ue.userData.dynamicMesh=!0,we.traverse(me=>{me.isMesh&&(me.userData.dynamicMesh=!0)}),R.traverse(me=>{me.isMesh&&(me.userData.dynamicMesh=!0)}),vt(L,!1),{hoodFixedGroup:f,foldingSegmentGroup:L,foldingHingePivot:R,inspectionFlapPivot:de,safetySwitchLed:Ue,winchCableMesh:Se,winchAnchorWorld:ie,foldLugLocal:Ye,safetyChainGroup:we}}function m0(i){const e=new Ve,t=.21,n=.88,s=.14,r=.02,a=new ci,o=9;for(let d=0;d<=o;d++){const f=d/o,m=-n/2+f*n,_=Math.sin(m)*t,g=(1-Math.cos(m))*t;d===0?a.moveTo(_,g):a.lineTo(_,g)}for(let d=o;d>=0;d--){const f=d/o,m=-n/2+f*n,_=Math.sin(m)*(t+r),g=(1-Math.cos(m))*(t+r)+r*.55;a.lineTo(_,g)}a.closePath();const l=new Vn(a,{depth:s,bevelEnabled:!0,bevelThickness:.003,bevelSize:.003,bevelSegments:2});l.rotateX(-Math.PI/2),l.rotateY(Math.PI);const c=new D(l,i.hardCastIron);c.position.y=.002,e.add(c);const h=new D(new Re(.12,.095,.007),i.tanPaper);h.position.set(0,.075,-.004);const u=new D(new Re(.1,.11,.02),i.anthracite);return u.position.set(0,.09,-.016),e.add(h,u),[-.032,.032].forEach(d=>{const f=Lt(.009,.038,i.machinedSteel);f.rotation.x=Math.PI/2,f.position.set(d,.075,-.018),e.add(f)}),e}function g0(i){const e=on,t=new Ve;t.position.set(0,e.wearFloorTop,0);const n=e.coreTopY-e.wearFloorTop+.015,s=n+.115,r=new Ve,a=new Ve,o=new Ve,l=new Ve,c=new Ve,h=new Ve,u=.22,d=new D(new ve(.62,.635,u,28,1,!0),i.tekaGrey.clone());d.material.side=Mt,d.position.y=n+u/2;const f=new D(new ve(.635,.635,.026,28),i.anthracite);f.position.y=n+.013;const m=new D(new ve(.24,.26,n+u,22),i.hardCastIron);m.position.y=(n+u)*.5;for(let ee=0;ee<8;ee++){const ce=ee/8*Math.PI*2+Math.PI/8,ue=new D(new Re(.36,u-.03,.018),i.tekaGrey);ue.position.set(Math.cos(ce)*.43,n+u*.5,Math.sin(ce)*.43),ue.rotation.y=-ce,r.add(ue)}const _=n+u;r.add(d,f,m,cs(12,.21,_+.01,.009,.016,i.machinedSteel));const g=new D(new ve(.085,.085,.045,14),i.anthracite);g.position.set(0,_+.022,0);const p=new D(new ve(.072,.072,.11,14),i.sightGlass);p.position.set(0,_+.095,0);const A=new D(new ve(.066,.066,.016,12),i.safetyRed);A.position.set(0,_+.08,0),r.add(g,p,A);const M=new D(new ve(.28,.655,.13,28),i.bodyMain);M.position.y=_+.07;const x=new D(new ai(.65,.011,6,28),i.rubberBlack);x.rotation.x=Math.PI/2,x.position.y=_+.006;const N=new D(new ve(.28,.28,.02,24),i.tekaGrey);N.position.y=_+.14,a.add(M,x,N),a.traverse(ee=>{ee.isMesh&&(ee.userData.dynamicMesh=!0)}),r.add(a),[{angle:0,radius:.84,paddleTilt:.36},{angle:1*Math.PI*2/8,radius:.97,paddleTilt:-.34},{angle:2*Math.PI*2/8,radius:1.1,paddleTilt:.35},{angle:3*Math.PI*2/8,radius:1.22,paddleTilt:-.36},{angle:4*Math.PI*2/8,radius:1.34,paddleTilt:.34},{angle:5*Math.PI*2/8,radius:1.48,paddleTilt:-.3},{angle:6*Math.PI*2/8,radius:1.16,paddleTilt:.36}].forEach(ee=>{const ce=ee.angle,ue=new Ve;ue.rotation.y=-ce;const Ne=new D(new ve(.056,.056,.11,14),i.anthracite);Ne.rotation.z=Math.PI/2,Ne.position.set(.62,s,0);const qe=new D(new ve(.044,.044,.13,14),i.brass);qe.rotation.z=Math.PI/2,qe.position.set(.62,s,0);const Y=h0(.038,.009,.21,6,i.machinedSteel);Y.rotation.z=Math.PI/2,Y.position.set(.41,s+.015,.05);const le=new D(new ve(.045,.045,.024,12),i.anthracite);le.rotation.z=Math.PI/2,le.position.set(.29,s+.015,.05);const ye=new D(new Nt(new Ot([new T(.08,_+.02,0),new T(.36,_-.02,.02),new T(.6,s+.04,0)]),8,.0045,6,!1),i.copper);ue.add(Ne,qe,Y,le,ye),r.add(ue);const oe=new Ve;oe.rotation.y=-ce;const be=ee.radius,Ce=-.13,ke=new Ot([new T(.58,s,0),new T(.58+(be-.58)*.48,s,Ce*.3),new T(be-.03,s-.03,Ce*.72)]),We=new D(new Nt(ke,10,.032,8,!1),i.anthracite),J=Lt(.012,.075,i.machinedSteel);J.position.set(.58+(be-.58)*.48,s+.02,Ce*.3);const ae=new T(be-.03,s-.04,Ce*.72),E=new D(new Re(.08,.095,.088),i.tekaGrey);E.position.copy(ae),[-.024,.024].forEach(w=>{const v=Lt(.0085,.098,i.machinedSteel);v.rotation.z=Math.PI/2,v.position.set(ae.x,ae.y,ae.z+w),oe.add(v)});const re=new Ot([ae.clone(),new T(be-.01,.22,Ce*.88),new T(be,.07,Ce)]),Z=new D(new Nt(re,8,.028,8,!1),i.anthracite),he=new Ot([new T(be-.014,.29,Ce*.83),new T(be-.005,.19,Ce*.91),new T(be,.09,Ce*.98)]),te=new D(new Nt(he,7,.038,8,!1),i.purAmber);oe.add(We,J,E,Z,te),o.add(oe);const Me=new T(be,0,Ce).applyAxisAngle(new T(0,1,0),-ce),pe=m0(i);pe.position.set(Me.x,.002,Me.z),pe.rotation.y=-ce+ee.paddleTilt,l.add(pe)});const P=7*Math.PI*2/8,L=new Ve;L.rotation.y=-P;const S=new D(new ve(.056,.056,.11,14),i.anthracite);S.rotation.z=Math.PI/2,S.position.set(.62,s,0),L.add(S);const y=new Ot([new T(.58,s,0),new T(1.14,s,-.08),new T(1.58,.34,-.05),new T(1.62,.16,0)]),R=new D(new Nt(y,14,.028,8,!1),i.anthracite),z=new D(new Re(.06,.16,.12),i.tekaGrey);z.position.set(1.645,.16,0);const B=ei(1.666,1.686,-.085,.085,.34,i.hardCastIron,12);B.position.y=.004;const W=new D(new Re(.11,.14,.018),i.hardCastIron);W.position.set(1.615,.074,.09),W.rotation.y=-.45,L.add(R,z,B,W);const q=new Ve;q.rotation.y=-Math.PI*.5;const H=new D(new Re(.12,.26,.045),i.anthracite);H.position.set(.71,.29,0);const Q=ei(.682,.7,-.12,.12,.28,i.hardCastIron,10);Q.position.y=.004,q.add(H,Q),c.add(L,q);const G=hs(e.coreOuterRadius+.022,e.tankInnerRadius-.022,0,Math.PI*2-1e-4,.24,i.concreteMix,48);h.add(G);for(let ee=0;ee<14;ee++){const ce=ee/14*Math.PI*2,ue=.92+ee%3*.24,Ne=new D(new Xi(.14,8,6),i.concreteMix);Ne.scale.set(1.4,.3,1.1),Ne.position.set(Math.cos(ce)*ue,.23,Math.sin(ce)*ue),h.add(Ne)}return h.visible=!1,pt(r,"rotor_hub"),pt(a,"rotor_hub"),pt(o,"mixing_arms"),pt(l,"mixing_paddles"),pt(c,"wall_scrapers"),pt(h,"mixing_paddles",!0),vt(r,!1),vt(a,!1),vt(o,!1),vt(l,!1),vt(c,!1),vt(h,!1),t.add(r,o,l,c,h),{rotorSpinGroup:t,rotorHubGroup:r,rotorCoverMesh:a,mixingArmsGroup:o,mixingPaddlesGroup:l,wallScrapersGroup:c,concreteBatchGroup:h}}function _0(i){const t=on.boxFrameBottom+.2,n=new Ve,s=new Ve,r=new Ve,a=new Ve,o=new Ve,l=new Ve,c=new Ve,h=new Ve,u=new Ve,d=-2.14,f=new D(new ve(.275,.275,.62,24),i.motorBlue);f.rotation.z=Math.PI/2,f.position.set(d,t,0),n.add(f);for(let Ae=0;Ae<28;Ae++){const K=Ae/28*Math.PI*2,de=new D(new Re(.58,.022,.008),i.motorBlue);de.position.set(d,t+Math.cos(K)*.284,Math.sin(K)*.284),de.rotation.x=-K,de.userData.noShadow=!0,n.add(de)}const m=new D(new ve(.28,.245,.22,22),i.motorBlue);m.rotation.z=Math.PI/2,m.position.set(d-.42,t,0);const _=new D(new ys(.24,18),i.wireMesh);_.rotation.y=-Math.PI/2,_.position.set(d-.531,t,0);const g=new D(new ve(.265,.155,.12,22),i.motorBlue);g.rotation.z=Math.PI/2,g.position.set(d+.37,t,0);const p=new D(new ve(.042,.042,.16,14),i.machinedSteel);p.rotation.z=Math.PI/2,p.position.set(d+.49,t,0),[-.254,.254].forEach(Ae=>{const K=new D(new Re(.54,.045,.11),i.anthracite);K.position.set(d,t-.292,Ae),[-.21,.21].forEach(de=>{const Le=Lt(.014,.032,i.machinedSteel);Le.position.set(d+de,t-.262,Ae),n.add(Le)}),n.add(K)});const A=new D(new Re(.22,.18,.2),i.motorBlue);A.position.set(d+.06,t+.35,.04);const M=new D(new ve(.02,.02,.06,8),i.brass);M.rotation.x=Math.PI/2,M.position.set(d+.06,t+.33,.15);const x=new D(new ai(.035,.01,6,12),i.machinedSteel);x.position.set(d-.16,t+.325,0);const N=new D(new Tn(.18,.09),i.rotationArrow);N.position.set(d-.1,t-.04,.298),n.add(m,_,g,p,A,M,x,N),pt(n,"drive_motor"),vt(n,!0);const C=-1.52;r.position.set(C,t,0);const P=new D(new ve(.152,.152,.075,22),i.castAluminum);P.rotation.z=Math.PI/2;const L=new D(new ve(.148,.09,.042,22),i.castAluminum);L.rotation.z=Math.PI/2,L.position.x=-.058;const S=new D(new ve(.09,.148,.042,22),i.castAluminum);S.rotation.z=Math.PI/2,S.position.x=.058;const y=new D(new ve(.096,.096,.065,18),i.motorBlue);y.rotation.z=Math.PI/2,y.position.x=-.1;const R=new D(new ve(.078,.078,.05,16),i.anthracite);R.rotation.z=Math.PI/2,R.position.x=.095;for(let Ae=0;Ae<16;Ae++){const K=Ae/16*Math.PI*2,de=new D(new Re(.095,.014,.008),i.castAluminum);de.position.set(0,Math.cos(K)*.154,Math.sin(K)*.154),de.rotation.x=-K,r.add(de);const Le=Lt(.006,.022,i.machinedSteel);Le.rotation.z=Math.PI/2,Le.position.set(0,Math.cos(K)*.136,Math.sin(K)*.136),r.add(Le)}[0,Math.PI].forEach(Ae=>{const K=Lt(.01,.02,i.safetyRed);K.position.set(.02,Math.cos(Ae)*.158,Math.sin(Ae)*.158),K.rotation.x=-Ae,r.add(K)});const z=new D(new Re(.02,.018,.016),i.machinedSteel);z.position.set(-.03,0,.162),r.add(P,L,S,y,R,z),pt(r,"fluid_coupling"),vt(r,!1);const B=new Ve,W=new D(new Re(.08,.025,.1),i.anthracite);W.position.set(C-.03,t-.05,.21);const q=new D(new ve(.013,.013,.075,10),i.brass);q.rotation.x=Math.PI/2,q.position.set(C-.03,t,.205);const H=new D(new Xi(.01,8,8),i.safetyGreen);H.position.set(C-.03,t+.016,.238);const Q=new D(new Tn(.11,.042),i.voithLabel);Q.position.set(C-.03,t-.095,.215),B.add(W,q,H,Q),pt(B,"fluid_coupling"),vt(B,!1);const G=new D(new ve(.188,.188,.21,22,1,!0),i.perforatedGuard);G.rotation.z=Math.PI/2,G.position.set(C,t,0);const ee=new D(new ai(.188,.011,6,22),i.bodyMain);ee.rotation.y=Math.PI/2,ee.position.set(C-.105,t,0);const ce=ee.clone();ce.position.x=C+.105,a.add(G,ee,ce),pt(a,"fluid_coupling"),vt(a,!1),s.add(r,B,a);const ue=-.86;l.position.set(ue,t,0);const Ne=new D(new ve(.042,.042,.86,14),i.machinedSteel);Ne.rotation.z=Math.PI/2;const qe=new D(new ve(.054,.054,.11,14),i.rubberBlack);qe.rotation.z=Math.PI/2,[-.47,.47].forEach(Ae=>{const K=new D(new Re(.065,.115,.095),i.anthracite);K.position.x=Ae;const de=new D(new ve(.015,.015,.095,8),i.machinedSteel);de.position.x=Ae;const Le=new D(new ve(.005,.007,.022,6),i.brass);Le.rotation.x=Math.PI/2,Le.position.set(Ae,0,.048),l.add(K,de,Le)});const Y=new D(new ve(.092,.092,.024,14),i.machinedSteel);Y.rotation.z=Math.PI/2,Y.position.x=-.52;const le=Y.clone();le.position.x=.52,l.add(Ne,qe,Y,le),pt(l,"cardan_shaft"),vt(l,!1);const ye=new Ve,oe=new D(new Re(1.06,.014,.23),i.bodyMain);oe.position.set(ue,t+.115,0);const be=new D(new Re(1.06,.23,.014),i.bodyMain);be.position.set(ue,t,.115);const Ce=be.clone();Ce.position.z=-.115,ye.add(oe,be,Ce),pt(ye,"cardan_shaft"),vt(ye,!1),c.position.set(ue,t-.115,-.11);const ke=new D(new Re(1.06,.014,.22),i.tekaGrey);ke.position.set(0,0,.11),ke.userData.dynamicMesh=!0,c.add(ke),pt(c,"cardan_shaft"),o.add(l,ye,c);const We=new D(new ve(.47,.47,.026,28),i.hardCastIron);We.position.set(0,.847,0);const J=new D(new ve(.41,.425,.145,28),i.hardCastIron);J.position.set(0,.762,0);const ae=new D(new ve(.445,.445,.022,28),i.anthracite);ae.position.set(0,.684,0);const E=new D(new Re(.54,.18,.52),i.hardCastIron);E.position.set(0,.595,0);const re=new D(new ve(.35,.32,.19,24),i.hardCastIron);re.position.set(0,.59,0);const Z=new D(new ve(.145,.145,.03,18),i.anthracite);Z.rotation.z=Math.PI/2,Z.position.set(.28,t-.02,0),[1,-1].forEach(Ae=>{const K=new D(new ve(.155,.155,.026,18),i.anthracite);K.rotation.x=Math.PI/2,K.position.set(0,.595,Ae*.265),h.add(K)});const he=new D(new ve(.31,.255,.11,24),i.hardCastIron);he.position.set(0,.46,0);for(let Ae=0;Ae<12;Ae++){const K=Ae/12*Math.PI*2,de=new D(new Re(.024,.135,.048),i.hardCastIron);de.position.set(Math.cos(K)*.425,.76,Math.sin(K)*.425),de.rotation.y=-K;const Le=new D(new Re(.022,.1,.042),i.hardCastIron);Le.position.set(Math.cos(K)*.285,.46,Math.sin(K)*.285),Le.rotation.y=-K,h.add(de,Le)}const te=new D(new ve(.245,.245,.022,24),i.anthracite);te.position.set(0,.398,0);const Me=Lt(.022,.028,i.brass);Me.position.set(0,.382,0);const pe=new D(new ve(.11,.135,.17,18),i.hardCastIron);pe.rotation.z=Math.PI/2,pe.position.set(-.24,t,0);const w=new D(new ve(.155,.155,.024,18),i.anthracite);w.rotation.z=Math.PI/2,w.position.set(-.27,t,0),u.position.set(-.33,t,0);for(let Ae=0;Ae<8;Ae++){const K=new D(new Re(.012,.22,.038),i.machinedSteel);K.rotation.x=Ae/8*Math.PI*2,K.userData.dynamicMesh=!0,u.add(K)}const v=new D(new ve(.145,.145,.065,20,1,!0),i.perforatedGuard);v.rotation.z=Math.PI/2,v.position.set(-.33,t,0);const O=new D(new ve(.032,.032,.018,14),i.brass);O.rotation.x=Math.PI/2,O.position.set(.09,.56,.278);const I=new D(new ve(.022,.022,.02,12),i.sightGlass);I.rotation.x=Math.PI/2,I.position.set(.09,.56,.28);const ne=new D(new ve(.016,.016,.075,10),i.brass);ne.rotation.x=Math.PI/2,ne.position.set(.18,.72,-.28);const $=new Ot([new T(.2,.46,-.2),new T(.32,.41,-.58),new T(.42,.58,-.72)]),Ie=new D(new Nt($,10,.018,8,!1),i.machinedSteel),_e=new D(new ve(.026,.026,.032,10),i.brass);_e.position.set(.42,.605,-.72);const Ee=new D(new ve(.022,.018,.055,10),i.safetyYellow);return Ee.position.set(.485,.595,-.72),h.add(We,J,ae,E,re,Z,he,te,cs(16,.435,.832,.008,.014,i.machinedSteel),cs(16,.415,.672,.008,.014,i.machinedSteel),cs(16,.215,.386,.007,.012,i.machinedSteel),Me,pe,w,u,v,O,I,ne,Ie,_e,Ee),pt(h,"transmission"),vt(h,!0),{driveMotorGroup:n,fluidCouplingGroup:s,couplingSpinGroup:r,couplingGuardGroup:a,cardanShaftGroup:o,cardanSpinGroup:l,cardanGuardPivot:c,transmissionGroup:h,transmissionFanGroup:u}}function v0(i){const e=on,t=new Ve,n=new Ve,s=new Ve,r=[],a=new Ve,o=new Ve;n.position.set(e.pivotX,0,e.pivotZ);const l=new D(new ve(.125,.125,.25,20),i.hardCastIron);l.position.set(e.pivotX,.7,e.pivotZ);const c=new D(new ve(.165,.165,.024,20),i.anthracite);c.position.set(e.pivotX,.844,e.pivotZ);const h=new D(new ve(.15,.15,.032,18),i.machinedSteel);h.position.set(e.pivotX,.565,e.pivotZ);for(let Ue=0;Ue<4;Ue++){const me=Ue/4*Math.PI*2+Math.PI/4,Fe=Lt(.012,.04,i.machinedSteel);Fe.position.set(e.pivotX+Math.cos(me)*.126,.54,e.pivotZ+Math.sin(me)*.126),t.add(Fe)}[-.055,0,.055].forEach(Ue=>{const me=Lt(.009,.032,i.brass);me.position.set(e.pivotX+Ue,.54,e.pivotZ),t.add(me)}),[-.055,.055].forEach(Ue=>{const me=Lt(.009,.02,i.brass);me.position.set(e.pivotX+Ue,.815,e.pivotZ+.12),me.rotation.x=Math.PI/2,t.add(me)});const u=new D(new Nt(new Ot([new T(e.pivotX+.12,.72,e.pivotZ),new T(e.pivotX+.25,.68,e.pivotZ+.18),new T(e.pivotX+.36,.65,e.pivotZ+.35)]),8,.006,6,!1),i.copper);t.add(l,c,h,u);const d=new Ve,f=ls(e.tankInnerRadius-.023,e.gateRMin+.003,e.gateRMax-.003,e.gatePStart+.005).points,m=ls(e.tankInnerRadius-.021,e.gateRMin+.001,e.gateRMax-.001,e.gatePStart+.002).points,_=Zs(f,.026,i.anthracite,e.pivotX,e.pivotZ);_.position.y=.858;const g=Zs(m,.004,i.rubberBlack,e.pivotX,e.pivotZ);g.position.y=.884;const p=Zs(f,.024,i.hardCastIron,e.pivotX,e.pivotZ);p.position.y=e.floorSteelTop;const A=ls(1.63,.12,e.gateRMax-.07,e.gatePStart+.08).points;for(let Ue=-8;Ue<=8;Ue++)for(let me=-8;me<=8;me++){const Fe=e.pivotX+Ue*.13,Je=e.pivotZ+me*.13;if(!Fc(Fe,Je,A))continue;const ct=new D(new ve(.014,.01,.004,10),i.machinedSteel);ct.position.set(Fe-e.pivotX,e.wearFloorTop-.0015,Je-e.pivotZ),d.add(ct)}const M=new D(new ve(.055,.055,.034,16),i.machinedSteel);M.position.set(0,.84,0);const x=new D(new Re(.14,.018,.03),i.safetyYellow);x.position.set(.11,.64,.04),d.add(_,g,p,M,x),pt(d,"discharge_slide"),vt(d,!1),d.traverse(Ue=>{Ue.isMesh&&(Ue.userData.dynamicMesh=!0)}),n.add(d),t.add(n),pt(t,"discharge_slide"),vt(t,!1);const N=e.protectorRadius,C=.62,P=.932,L=P-C,S=(P+C)*.5,y=Ue=>Math.hypot(e.pivotX+N*Math.cos(Ue),e.pivotZ+N*Math.sin(Ue)),R=Ue=>{let me=e.pivotAngle;const Fe=.01;for(;y(me)>e.tankOuterRadius;)me+=Ue*Fe;let Je=me-Ue*Fe,ct=me;for(let Kt=0;Kt<30;Kt++){const ln=(Je+ct)*.5;y(ln)>e.tankOuterRadius?Je=ln:ct=ln}return(Je+ct)*.5},z=R(1),B=R(-1),W=new D(new ve(N,N,L,32,1,!0,Math.PI/2-z,z-B),i.bodyMain.clone());W.material.side=Mt,W.position.set(e.pivotX,S,e.pivotZ),W.userData.dynamicMesh=!0,r.push(W);const q=[];for(let Ue=0;Ue<=32;Ue++){const me=B+Ue/32*(z-B);q.push([e.pivotX+N*Math.cos(me),e.pivotZ+N*Math.sin(me)])}const H=Math.atan2(q[32][1],q[32][0]);let G=Math.atan2(q[0][1],q[0][0])-H;for(;G>Math.PI;)G-=Math.PI*2;for(;G<-Math.PI;)G+=Math.PI*2;for(let Ue=1;Ue<16;Ue++){const me=H+Ue/16*G;q.push([Math.cos(me)*e.tankOuterRadius,Math.sin(me)*e.tankOuterRadius])}const ee=Zs(q,.012,i.bodyMain.clone());ee.position.y=.92,ee.userData.dynamicMesh=!0,r.push(ee);const ce=e.gatePStart+.65,ue=new T(e.pivotX+.48*Math.cos(ce),.745,e.pivotZ+.48*Math.sin(ce)),Ne=new D(new ve(.27,.24,.21,24,1,!0),i.tekaGrey.clone());Ne.material.side=Mt,Ne.position.copy(ue);const qe=hs(.23,.31,0,Math.PI*2-1e-4,.02,i.bodyMain,24);qe.position.set(ue.x,.62,ue.z);const Y=Ue=>{const me=new D(new Xi(.016,10,10),new et({color:Ue,emissive:Ue,emissiveIntensity:.25}));return me.userData.dynamicMesh=!0,me},le=Y(2278750),ye=Y(16096779),oe=Y(3718648);[{ang:.25,led:le},{ang:.95,led:ye},{ang:1.65,led:oe}].forEach(({ang:Ue,led:me})=>{const Fe=e.pivotX+Math.cos(Ue)*.21,Je=e.pivotZ+Math.sin(Ue)*.21,ct=new D(new Re(.04,.055,.036),i.tekaOrange);ct.position.set(Fe,.64,Je),me.position.set(Fe,.682,Je),s.add(ct,me)}),s.add(W,ee,Ne,qe),pt(s,"discharge_protector"),vt(s,!1);const Ce=new D(new ve(.064,.064,.1,14),i.hardCastIron);Ce.rotation.z=Math.PI/2,Ce.position.set(.29,.6,-.22);const ke=new D(new ve(.06,.06,.18,14),i.tekaOrange);ke.position.set(.41,.58,-.36);const We=Lt(.056,.025,i.anthracite);We.position.set(.41,.48,-.36);const J=new D(new Nt(new Ot([new T(.41,.65,-.36),new T(.35,.65,-.28),new T(.29,.61,-.22)]),8,.012,6,!1),i.machinedSteel),ae=new D(new Re(.36,.18,.018),i.anthracite);ae.position.set(.18,.58,-.608);const E=new D(new Re(.15,.1,.095),i.machinedSteel);E.position.set(.11,.58,-.665),[-.05,.05].forEach(Ue=>{const me=new D(new Re(.044,.048,.048),i.rubberBlack);me.position.set(.11+Ue,.648,-.665),a.add(me)});const re=new D(new ve(.015,.015,.042,10),i.brass);re.rotation.x=Math.PI/2,re.position.set(.11,.58,-.725);const Z=new D(new Re(.08,.1,.08),i.tekaGrey);Z.position.set(.27,.58,-.665);const he=new D(new ve(.009,.009,.28,8),i.machinedSteel);he.rotation.z=-.32,he.position.set(.32,.71,-.68);const te=new D(new ve(.014,.014,.08,8),i.safetyRed);te.rotation.z=-.32,te.position.set(.36,.81,-.68);const Me=Fl(.012,.036,i.brass);Me.rotation.z=-Math.PI/2,Me.position.set(.19,.54,-.665);const pe=Fl(.012,.036,i.brass);pe.rotation.z=Math.PI/2,pe.position.set(e.pivotX-.12,.7,e.pivotZ-.02);const w=new Nt(new Ot([new T(.19,.54,-.665),new T(.65,.54,-.62),new T(.65,.62,.32),new T(e.pivotX-.11,.7,e.pivotZ-.02)]),14,.01,6,!1),v=new Nt(new Ot([new T(.22,.51,-.665),new T(.67,.51,-.6),new T(.67,.59,.34),new T(e.pivotX-.11,.66,e.pivotZ+.03)]),14,.01,6,!1),O=new Nt(new Ot([new T(.29,.55,-.22),new T(.2,.41,-.58),new T(.11,.53,-.665)]),10,.01,6,!1);a.add(Ce,ke,We,J,ae,E,re,Z,he,te,Me,pe,new D(w,i.hydraulicHose),new D(v,i.hydraulicHose),new D(O,i.hydraulicHose)),pt(a,"hydraulics_integrated"),vt(a,!1);const I=new T(-.26,.44,.77),ne=new D(new Re(.4,.022,.32),i.structuralBeam);ne.position.set(I.x,I.y-.13,I.z-.02);const $=new D(new Re(.4,.32,.022),i.structuralBeam);$.position.set(I.x,I.y+.02,.608);const Ie=new D(new Re(.36,.22,.26),i.tekaGrey);Ie.position.copy(I);const _e=new D(new Re(.38,.018,.28),i.anthracite);_e.position.set(I.x,I.y+.118,I.z);const Ee=Lt(.013,.02,i.brass);Ee.position.set(I.x+.11,I.y-.12,I.z);const Ae=Lt(.011,.016,i.machinedSteel);Ae.rotation.x=Math.PI/2,Ae.position.set(I.x-.1,I.y-.04,I.z+.135);const K=new D(new Re(.04,.13,.012),i.oilSightGauge);K.position.set(I.x+.11,I.y,I.z+.134);const de=new D(new ve(.082,.082,.19,16),i.motorBlue);de.position.set(I.x-.095,I.y+.22,I.z-.01);const Le=new D(new ve(.086,.08,.045,16),i.motorBlue);Le.position.set(I.x-.095,I.y+.335,I.z-.01);const He=new D(new Re(.06,.065,.06),i.motorBlue);He.position.set(I.x-.095,I.y+.23,I.z+.08);const De=new D(new ve(.04,.04,.12,12),i.tekaOrange);De.position.set(I.x+.1,I.y+.185,I.z-.06);const $e=new D(new ve(.011,.011,.026,8),i.safetyGreen);$e.position.set(I.x+.1,I.y+.258,I.z-.06);const Ye=new D(new Re(.1,.072,.072),i.machinedSteel);Ye.position.set(I.x+.045,I.y+.165,I.z+.055);const tt=new D(new Re(.036,.038,.038),i.rubberBlack);tt.position.set(I.x+.045,I.y+.22,I.z+.055);const U=new D(new ve(.012,.012,.036,8),i.brass);U.position.set(I.x+.11,I.y+.165,I.z+.055);const xe=new D(new ve(.038,.038,.018,16),i.machinedSteel);xe.rotation.x=Math.PI/2,xe.position.set(I.x+.035,I.y+.285,I.z+.095);const j=new D(new ys(.033,16),i.pressureGaugeDial);j.position.set(I.x+.035,I.y+.285,I.z+.106);const ie=new D(new Re(.05,.068,.05),i.anthracite);ie.position.set(I.x+.14,I.y+.16,I.z+.01);const Se=new D(new ve(.0065,.0065,.16,6),i.safetyRed);Se.rotation.z=-.32,Se.position.set(I.x+.168,I.y+.25,I.z+.01);const we=new D(new ve(.022,.022,.036,10),i.safetyRed);we.position.set(I.x+.01,I.y+.145,I.z-.075);const Xe=new D(new Nt(new Ot([new T(I.x+.09,I.y+.165,I.z+.05),new T(.12,.62,.76),new T(e.pivotX-.12,.68,e.pivotZ+.04)]),10,.01,6,!1),i.hydraulicHose);return o.add(ne,$,Ie,_e,Ee,Ae,K,de,Le,He,De,$e,Ye,tt,U,xe,j,ie,Se,we,Xe),pt(o,"separate_hydraulic_unit"),vt(o,!1),{dischargeSlideGroup:t,dischargePivotGroup:n,dischargeProtectorGroup:s,dischargeProtectorShells:r,hydraulicsIntegratedGroup:a,separateHydraulicGroup:o,limitSwitchLeds:{closed:le,partial:ye,open:oe}}}class x0{constructor(){se(this,"root",new Ve);se(this,"mats");se(this,"occluderMeshes",[]);se(this,"partGroups",new Map);se(this,"explodables",[]);se(this,"originalMaterials",new Map);se(this,"highlightMaterials",new Map);se(this,"supportStandGroup");se(this,"rotorCoverMesh");se(this,"fluidCouplingGroup");se(this,"couplingSpinGroup");se(this,"couplingGuardGroup");se(this,"separateHydraulicGroup");se(this,"concreteBatchGroup");se(this,"dischargeProtectorShells");se(this,"foldingSegmentGroup");se(this,"foldingHingePivot");se(this,"inspectionFlapPivot");se(this,"safetySwitchLed");se(this,"winchCableMesh");se(this,"winchAnchorWorld");se(this,"foldLugLocal");se(this,"safetyChainGroup");se(this,"rotorSpinGroup");se(this,"cardanSpinGroup");se(this,"cardanGuardPivot");se(this,"transmissionFanGroup");se(this,"dischargePivotGroup");se(this,"limitSwitchLeds");se(this,"curExplode",0);se(this,"curFoldingRad",0);se(this,"curInspectionRad",0);se(this,"curDischargeRad",0);se(this,"curCardanGuardRad",0);se(this,"curRpm",0);se(this,"concreteLevel",1);se(this,"selectedPartId",null);se(this,"hoveredPartId",null);se(this,"isolatedPartId",null);se(this,"flashPartId",null);se(this,"flashColorHex",2278750);se(this,"flashTimer",0);se(this,"tmpVecA",new T);se(this,"tmpVecB",new T);se(this,"upVec",new T(0,1,0));se(this,"state",{running:!1,interlockTripped:!1,rpm:0,foldingDeg:0,inspectionOpen:!1,dischargeDeg:0,explodeRatio:0,viewMode:"solid",paintTheme:"teka_modern",rotorCoverVisible:!0,fluidCouplingVisible:!0,couplingGuardVisible:!0,separateUnitVisible:!0,supportStandVisible:!1,cardanGuardOpen:!1,dischargeProtectorGhost:!1,concreteBatchVisible:!1});this.mats=s0();const e=f0(this.mats),t=p0(this.mats),n=g0(this.mats),s=_0(this.mats),r=v0(this.mats);this.supportStandGroup=e.supportStandGroup,this.rotorCoverMesh=n.rotorCoverMesh,this.fluidCouplingGroup=s.fluidCouplingGroup,this.couplingSpinGroup=s.couplingSpinGroup,this.couplingGuardGroup=s.couplingGuardGroup,this.separateHydraulicGroup=r.separateHydraulicGroup,this.concreteBatchGroup=n.concreteBatchGroup,this.dischargeProtectorShells=r.dischargeProtectorShells,this.foldingSegmentGroup=t.foldingSegmentGroup,this.foldingHingePivot=t.foldingHingePivot,this.inspectionFlapPivot=t.inspectionFlapPivot,this.safetySwitchLed=t.safetySwitchLed,this.winchCableMesh=t.winchCableMesh,this.winchAnchorWorld=t.winchAnchorWorld,this.foldLugLocal=t.foldLugLocal,this.safetyChainGroup=t.safetyChainGroup,this.rotorSpinGroup=n.rotorSpinGroup,this.cardanSpinGroup=s.cardanSpinGroup,this.cardanGuardPivot=s.cardanGuardPivot,this.transmissionFanGroup=s.transmissionFanGroup,this.dischargePivotGroup=r.dischargePivotGroup,this.limitSwitchLeds=r.limitSwitchLeds,this.registerPart("tank_frame",e.tankFrameGroup),this.registerPart("wear_floor",e.wearFloorGroup),this.registerPart("wear_walls",e.wearWallsGroup),this.registerPart("hood_fixed",t.hoodFixedGroup),this.registerPart("folding_segment",t.foldingSegmentGroup);const a=this.findSubPart(t.foldingSegmentGroup,"inspection_flap");a&&this.partGroups.set("inspection_flap",a),this.registerPart("rotor_hub",n.rotorHubGroup),this.registerPart("mixing_arms",n.mixingArmsGroup),this.registerPart("mixing_paddles",n.mixingPaddlesGroup),this.registerPart("wall_scrapers",n.wallScrapersGroup),this.registerPart("drive_motor",s.driveMotorGroup),this.registerPart("fluid_coupling",s.fluidCouplingGroup),this.registerPart("cardan_shaft",s.cardanShaftGroup),this.registerPart("transmission",s.transmissionGroup),this.registerPart("discharge_slide",r.dischargeSlideGroup),this.registerPart("discharge_protector",r.dischargeProtectorGroup),this.registerPart("hydraulics_integrated",r.hydraulicsIntegratedGroup),this.registerPart("separate_hydraulic_unit",r.separateHydraulicGroup),this.root.add(e.supportStandGroup,e.tankFrameGroup,e.wearFloorGroup,e.wearWallsGroup,t.hoodFixedGroup,t.foldingSegmentGroup,n.rotorSpinGroup,s.driveMotorGroup,s.fluidCouplingGroup,s.cardanShaftGroup,s.transmissionGroup,r.dischargeSlideGroup,r.dischargeProtectorGroup,r.hydraulicsIntegratedGroup,r.separateHydraulicGroup),[e.tankFrameGroup,t.hoodFixedGroup,t.foldingSegmentGroup,r.dischargeProtectorGroup].forEach(o=>{o.traverse(l=>{l.isMesh&&this.occluderMeshes.push(l)})}),this.root.traverse(o=>{if(o.isMesh){const l=o;this.originalMaterials.set(l,l.material)}})}findSubPart(e,t){let n=null;return e.traverse(s=>{!n&&s.userData.partId===t&&(n=s)}),n}registerPart(e,t){this.partGroups.set(e,t);const n=Pt.find(s=>s.id===e);n&&this.explodables.push({group:t,basePos:t.position.clone(),offset:new T(...n.explodeOffset)})}hasActiveAnimation(){if(this.state.running||this.curRpm>.05||this.flashTimer>0)return!0;const e=.002;return!!(Math.abs(this.curExplode-this.state.explodeRatio)>e||Math.abs(this.curFoldingRad-Ct.degToRad(this.state.foldingDeg))>e||Math.abs(this.curInspectionRad-Ct.degToRad(this.state.inspectionOpen?105:0))>e||Math.abs(this.curDischargeRad-Ct.degToRad(this.state.dischargeDeg))>e||Math.abs(this.curCardanGuardRad-Ct.degToRad(this.state.cardanGuardOpen?95:0))>e||this.state.concreteBatchVisible&&this.state.dischargeDeg>15&&this.concreteLevel>.09||this.state.concreteBatchVisible&&this.state.dischargeDeg<=15&&this.concreteLevel<.99)}setPaintTheme(e){this.state.paintTheme=e,r0(this.mats,e),this.highlightMaterials.clear(),this.originalMaterials.forEach(t=>{t instanceof et&&t!==this.mats.bodyMain&&t!==this.mats.tekaOrange&&t!==this.mats.tekaGrey&&t.bumpMap===this.mats.bodyMain.bumpMap&&(Math.abs(t.roughness-this.mats.bodyMain.roughness)<.01?t.color.copy(this.mats.bodyMain.color):Math.abs(t.roughness-this.mats.tekaGrey.roughness)<.01?t.color.copy(this.mats.tekaGrey.color):Math.abs(t.roughness-this.mats.tekaOrange.roughness)<.01&&t.color.copy(this.mats.tekaOrange.color))}),this.refreshMaterials()}setSelectedPart(e){this.selectedPartId=e,this.refreshMaterials()}setHoveredPart(e){this.hoveredPartId!==e&&(this.hoveredPartId=e,this.refreshMaterials())}setIsolatedPart(e){this.isolatedPartId=e,this.refreshMaterials()}flashPart(e,t){this.flashPartId=e,this.flashColorHex=t?2278750:15680580,this.flashTimer=1.3,this.refreshMaterials()}setViewMode(e){this.state.viewMode=e,e==="open_hood"?(this.state.foldingDeg=65,this.state.rotorCoverVisible=!1,this.enforceSafetyInterlock()):e==="solid"&&(this.state.foldingDeg=0,this.state.rotorCoverVisible=!0),this.refreshMaterials()}enforceSafetyInterlock(){this.state.foldingDeg>3?this.state.running&&(this.state.running=!1,this.state.interlockTripped=!0):this.state.interlockTripped=!1}toggleRunning(){return this.state.foldingDeg>3?(this.state.running=!1,this.state.interlockTripped=!0,!1):(this.state.interlockTripped=!1,this.state.running=!this.state.running,!0)}applyVisibilityToggles(){this.supportStandGroup.visible=this.state.supportStandVisible,this.rotorCoverMesh.visible=this.state.rotorCoverVisible,this.fluidCouplingGroup.visible=this.state.fluidCouplingVisible,this.couplingGuardGroup.visible=this.state.couplingGuardVisible,this.separateHydraulicGroup.visible=this.state.separateUnitVisible,this.concreteBatchGroup.visible=this.state.concreteBatchVisible,this.state.concreteBatchVisible&&this.concreteLevel<.25&&(this.concreteLevel=1),this.refreshMaterials()}getEmissiveVariant(e,t,n){if(!(e instanceof et))return e;let s=this.highlightMaterials.get(e);return s||(s=e.clone(),this.highlightMaterials.set(e,s)),s.color.copy(e.color),s.emissive.setHex(t),s.emissiveIntensity=n,s}refreshMaterials(){const e=this.state.viewMode==="xray";this.originalMaterials.forEach((t,n)=>{if(n===this.safetySwitchLed||n===this.limitSwitchLeds.closed||n===this.limitSwitchLeds.partial||n===this.limitSwitchLeds.open)return;if(this.state.dischargeProtectorGhost&&this.dischargeProtectorShells.includes(n)){n.material=this.mats.xrayGhost;return}const s=n.userData.partId,r=!!n.userData.skipSelectionHighlight,a=!r&&s!==void 0&&s===this.selectedPartId,o=!r&&s!==void 0&&s===this.hoveredPartId,l=!r&&s!==void 0&&s===this.flashPartId&&this.flashTimer>0;if(this.isolatedPartId&&s!==this.isolatedPartId){n.material=this.mats.xrayGhost;return}if(e&&(s==="tank_frame"||s==="hood_fixed"||s==="folding_segment"||s==="discharge_protector")){n.material=this.mats.xrayGhost;return}if(l&&!Array.isArray(t)){n.material=this.getEmissiveVariant(t,this.flashColorHex,.75);return}if(a&&!Array.isArray(t)){n.material=this.getEmissiveVariant(t,15357964,.42);return}if(o&&!Array.isArray(t)){n.material=this.getEmissiveVariant(t,3718648,.28);return}n.material=t})}update(e){const t=Math.min(1,e*8);let n=!1;const s=this.curExplode;if(this.curExplode=Ct.lerp(this.curExplode,this.state.explodeRatio,t),Math.abs(this.curExplode-s)>5e-4){for(const x of this.explodables)x.group.position.copy(x.basePos).addScaledVector(x.offset,this.curExplode);n=!0}const r=Ct.degToRad(this.state.foldingDeg),a=this.curFoldingRad;this.curFoldingRad=Ct.lerp(this.curFoldingRad,r,t),this.foldingHingePivot.rotation.x=-this.curFoldingRad,Math.abs(this.curFoldingRad-a)>5e-4&&(n=!0),this.foldingHingePivot.updateMatrixWorld(!0),this.tmpVecA.copy(this.foldLugLocal).applyMatrix4(this.foldingHingePivot.matrixWorld),this.foldingSegmentGroup.worldToLocal(this.tmpVecA),this.tmpVecB.copy(this.winchAnchorWorld);const o=this.tmpVecA.clone().sub(this.tmpVecB),l=Math.max(.05,o.length());this.winchCableMesh.position.copy(this.tmpVecB).addScaledVector(o,.5),this.winchCableMesh.scale.set(1,l,1),this.winchCableMesh.quaternion.setFromUnitVectors(this.upVec,o.normalize()),this.safetyChainGroup.visible=this.state.foldingDeg>15;const c=Ct.degToRad(this.state.inspectionOpen?105:0),h=this.curInspectionRad;this.curInspectionRad=Ct.lerp(this.curInspectionRad,c,t),this.inspectionFlapPivot.rotation.x=-this.curInspectionRad,Math.abs(this.curInspectionRad-h)>5e-4&&(n=!0);const u=Ct.degToRad(this.state.cardanGuardOpen?95:0),d=this.curCardanGuardRad;this.curCardanGuardRad=Ct.lerp(this.curCardanGuardRad,u,t),this.cardanGuardPivot.rotation.x=this.curCardanGuardRad,Math.abs(this.curCardanGuardRad-d)>5e-4&&(n=!0);const f=Ct.degToRad(this.state.dischargeDeg),m=this.curDischargeRad;this.curDischargeRad=Ct.lerp(this.curDischargeRad,f,t),this.dischargePivotGroup.rotation.y=-this.curDischargeRad,Math.abs(this.curDischargeRad-m)>5e-4&&(n=!0),this.state.concreteBatchVisible&&(this.state.dischargeDeg>15?this.concreteLevel=Math.max(.08,this.concreteLevel-e*.14):this.concreteLevel=Math.min(1,this.concreteLevel+e*.25),this.concreteBatchGroup.scale.y=this.concreteLevel);const _=this.state.dischargeDeg<=2,g=this.state.dischargeDeg>=20&&this.state.dischargeDeg<=68,p=this.state.dischargeDeg>=78;this.limitSwitchLeds.closed.material.emissiveIntensity=_?2:.15,this.limitSwitchLeds.partial.material.emissiveIntensity=g?2:.15,this.limitSwitchLeds.open.material.emissiveIntensity=p?2.2:.15;const A=this.safetySwitchLed.material;this.state.foldingDeg>3?(A.color.setHex(15680580),A.emissive.setHex(15680580)):(A.color.setHex(2278750),A.emissive.setHex(2278750));const M=this.state.running?22:0;if(this.curRpm=Ct.lerp(this.curRpm,M,e*3.5),this.state.rpm=this.curRpm,this.curRpm>.05){const x=this.curRpm*Math.PI*2/60;this.rotorSpinGroup.rotation.y-=x*e,this.couplingSpinGroup.rotation.x+=x*14*e,this.cardanSpinGroup.rotation.x+=x*14*e,this.transmissionFanGroup.rotation.x+=x*14*e}return this.flashTimer>0&&(this.flashTimer-=e,this.flashTimer<=0&&(this.flashTimer=0,this.flashPartId=null,this.refreshMaterials())),n}}const Bl={type:"change"},ho={type:"start"},Oc={type:"end"},$s=new fr,zl=new kn,y0=Math.cos(70*Ct.DEG2RAD),St=new T,Ht=2*Math.PI,ut={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Qr=1e-6;class b0 extends Vg{constructor(e,t=null){super(e,t),this.state=ut.NONE,this.enabled=!0,this.target=new T,this.cursor=new T,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Li.ROTATE,MIDDLE:Li.DOLLY,RIGHT:Li.PAN},this.touches={ONE:Ri.ROTATE,TWO:Ri.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new T,this._lastQuaternion=new Gn,this._lastTargetPosition=new T,this._quat=new Gn().setFromUnitVectors(e.up,new T(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Dl,this._sphericalDelta=new Dl,this._scale=1,this._panOffset=new T,this._rotateStart=new fe,this._rotateEnd=new fe,this._rotateDelta=new fe,this._panStart=new fe,this._panEnd=new fe,this._panDelta=new fe,this._dollyStart=new fe,this._dollyEnd=new fe,this._dollyDelta=new fe,this._dollyDirection=new T,this._mouse=new fe,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=S0.bind(this),this._onPointerDown=M0.bind(this),this._onPointerUp=w0.bind(this),this._onContextMenu=L0.bind(this),this._onMouseWheel=A0.bind(this),this._onKeyDown=R0.bind(this),this._onTouchStart=P0.bind(this),this._onTouchMove=C0.bind(this),this._onMouseDown=E0.bind(this),this._onMouseMove=T0.bind(this),this._interceptControlDown=D0.bind(this),this._interceptControlUp=I0.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Bl),this.update(),this.state=ut.NONE}update(e=null){const t=this.object.position;St.copy(t).sub(this.target),St.applyQuaternion(this._quat),this._spherical.setFromVector3(St),this.autoRotate&&this.state===ut.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Ht:n>Math.PI&&(n-=Ht),s<-Math.PI?s+=Ht:s>Math.PI&&(s-=Ht),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(St.setFromSpherical(this._spherical),St.applyQuaternion(this._quatInverse),t.copy(this.target).add(St),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){const o=St.length();a=this._clampDistance(o*this._scale);const l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){const o=new T(this._mouse.x,this._mouse.y,0);o.unproject(this.object);const l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;const c=new T(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=St.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):($s.origin.copy(this.object.position),$s.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot($s.direction))<y0?this.object.lookAt(this.target):(zl.setFromNormalAndCoplanarPoint(this.object.up,this.target),$s.intersectPlane(zl,this.target))))}else if(this.object.isOrthographicCamera){const a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Qr||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Qr||this._lastTargetPosition.distanceToSquared(this.target)>Qr?(this.dispatchEvent(Bl),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Ht/60*this.autoRotateSpeed*e:Ht/60/60*this.autoRotateSpeed}_getZoomScale(e){const t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){St.setFromMatrixColumn(t,0),St.multiplyScalar(-e),this._panOffset.add(St)}_panUp(e,t){this.screenSpacePanning===!0?St.setFromMatrixColumn(t,1):(St.setFromMatrixColumn(t,0),St.crossVectors(this.object.up,St)),St.multiplyScalar(e),this._panOffset.add(St)}_pan(e,t){const n=this.domElement;if(this.object.isPerspectiveCamera){const s=this.object.position;St.copy(s).sub(this.target);let r=St.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const n=this.domElement.getBoundingClientRect(),s=e-n.left,r=t-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const t=this.domElement;this._rotateLeft(Ht*this._rotateDelta.x/t.clientHeight),this._rotateUp(Ht*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateUp(Ht*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateUp(-Ht*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateLeft(Ht*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateLeft(-Ht*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){const t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{const n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const t=this.domElement;this._rotateLeft(Ht*this._rotateDelta.x/t.clientHeight),this._rotateUp(Ht*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){const t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new fe,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){const t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){const t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}}function M0(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function S0(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function w0(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Oc),this.state=ut.NONE;break;case 1:const e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function E0(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Li.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=ut.DOLLY;break;case Li.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ut.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ut.ROTATE}break;case Li.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ut.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ut.PAN}break;default:this.state=ut.NONE}this.state!==ut.NONE&&this.dispatchEvent(ho)}function T0(i){switch(this.state){case ut.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case ut.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case ut.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function A0(i){this.enabled===!1||this.enableZoom===!1||this.state!==ut.NONE||(i.preventDefault(),this.dispatchEvent(ho),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Oc))}function R0(i){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(i)}function P0(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Ri.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=ut.TOUCH_ROTATE;break;case Ri.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=ut.TOUCH_PAN;break;default:this.state=ut.NONE}break;case 2:switch(this.touches.TWO){case Ri.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=ut.TOUCH_DOLLY_PAN;break;case Ri.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=ut.TOUCH_DOLLY_ROTATE;break;default:this.state=ut.NONE}break;default:this.state=ut.NONE}this.state!==ut.NONE&&this.dispatchEvent(ho)}function C0(i){switch(this._trackPointer(i),this.state){case ut.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case ut.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case ut.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case ut.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=ut.NONE}}function L0(i){this.enabled!==!1&&i.preventDefault()}function D0(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function I0(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}class U0 extends Ec{constructor(){super();const e=new Re;e.deleteAttribute("uv");const t=new et({side:Bt}),n=new et,s=new kc(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);const r=new D(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);const a=new D(e,n);a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),this.add(a);const o=new D(e,n);o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),this.add(o);const l=new D(e,n);l.position.set(6.167,.857,7.803),l.rotation.set(0,.561,0),l.scale.set(3.927,6.285,3.687),this.add(l);const c=new D(e,n);c.position.set(-2.017,.018,6.124),c.rotation.set(0,.333,0),c.scale.set(2.002,4.566,2.064),this.add(c);const h=new D(e,n);h.position.set(2.291,-.756,-2.621),h.rotation.set(0,-.286,0),h.scale.set(1.546,1.552,1.496),this.add(h);const u=new D(e,n);u.position.set(-2.193,-.369,-5.547),u.rotation.set(0,.516,0),u.scale.set(3.875,3.487,2.986),this.add(u);const d=new D(e,Ei(50));d.position.set(-16.116,14.37,8.208),d.scale.set(.1,2.428,2.739),this.add(d);const f=new D(e,Ei(50));f.position.set(-16.109,18.021,-8.207),f.scale.set(.1,2.425,2.751),this.add(f);const m=new D(e,Ei(17));m.position.set(14.904,12.198,-1.832),m.scale.set(.15,4.265,6.331),this.add(m);const _=new D(e,Ei(43));_.position.set(-.462,8.89,14.52),_.scale.set(4.38,5.441,.088),this.add(_);const g=new D(e,Ei(20));g.position.set(3.235,11.486,-12.541),g.scale.set(2.5,2,.1),this.add(g);const p=new D(e,Ei(100));p.position.set(0,20,0),p.scale.set(1,.1,1),this.add(p)}dispose(){const e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(const t of e)t.dispose()}}function Ei(i){const e=new fs;return e.color.setScalar(i),e}class N0 extends wt{constructor(e=document.createElement("div")){super(),this.isCSS2DObject=!0,this.element=e,this.element.style.position="absolute",this.element.style.userSelect="none",this.element.setAttribute("draggable",!1),this.center=new fe(.5,.5),this.addEventListener("removed",function(){this.traverse(function(t){t.element instanceof t.element.ownerDocument.defaultView.Element&&t.element.parentNode!==null&&t.element.remove()})})}copy(e,t){return super.copy(e,t),this.element=e.element.cloneNode(!0),this.center=e.center,this}}const Ti=new T,Gl=new ft,Hl=new ft,Vl=new T,Wl=new T;class k0{constructor(e={}){const t=this;let n,s,r,a;const o={objects:new WeakMap},l=e.element!==void 0?e.element:document.createElement("div");l.style.overflow="hidden",this.domElement=l,this.getSize=function(){return{width:n,height:s}},this.render=function(m,_){m.matrixWorldAutoUpdate===!0&&m.updateMatrixWorld(),_.parent===null&&_.matrixWorldAutoUpdate===!0&&_.updateMatrixWorld(),Gl.copy(_.matrixWorldInverse),Hl.multiplyMatrices(_.projectionMatrix,Gl),h(m,m,_),f(m)},this.setSize=function(m,_){n=m,s=_,r=n/2,a=s/2,l.style.width=m+"px",l.style.height=_+"px"};function c(m){m.isCSS2DObject&&(m.element.style.display="none");for(let _=0,g=m.children.length;_<g;_++)c(m.children[_])}function h(m,_,g){if(m.visible===!1){c(m);return}if(m.isCSS2DObject){Ti.setFromMatrixPosition(m.matrixWorld),Ti.applyMatrix4(Hl);const p=Ti.z>=-1&&Ti.z<=1&&m.layers.test(g.layers)===!0,A=m.element;A.style.display=p===!0?"":"none",p===!0&&(m.onBeforeRender(t,_,g),A.style.transform="translate("+-100*m.center.x+"%,"+-100*m.center.y+"%)translate("+(Ti.x*r+r)+"px,"+(-Ti.y*a+a)+"px)",A.parentNode!==l&&l.appendChild(A),m.onAfterRender(t,_,g));const M={distanceToCameraSquared:u(g,m)};o.objects.set(m,M)}for(let p=0,A=m.children.length;p<A;p++)h(m.children[p],_,g)}function u(m,_){return Vl.setFromMatrixPosition(m.matrixWorld),Wl.setFromMatrixPosition(_.matrixWorld),Vl.distanceToSquared(Wl)}function d(m){const _=[];return m.traverseVisible(function(g){g.isCSS2DObject&&_.push(g)}),_}function f(m){const _=d(m).sort(function(p,A){if(p.renderOrder!==A.renderOrder)return A.renderOrder-p.renderOrder;const M=o.objects.get(p).distanceToCameraSquared,x=o.objects.get(A).distanceToCameraSquared;return M-x}),g=_.length;for(let p=0,A=_.length;p<A;p++)_[p].element.style.zIndex=g-p}}}const ea=[{id:"overview",label:"Overview",pos:[-4.75,3.15,5.55],target:[-.2,1,.15]},{id:"inside",label:"Inside",pos:[.95,3.05,2.45],target:[0,1.15,0]},{id:"underside",label:"Under",pos:[-.95,.16,1.95],target:[-.35,.62,0]},{id:"discharge",label:"Gate",pos:[2.3,.45,3.6],target:[.9,.75,1.5]},{id:"top",label:"Top",pos:[.01,5.3,.01],target:[0,1.15,0]}];class Xl{constructor(e,t,n){se(this,"scene",new Ec);se(this,"camera");se(this,"renderer");se(this,"labelRenderer");se(this,"controls");se(this,"mixer");se(this,"container");se(this,"raycaster",new Cl);se(this,"occlusionRaycaster",new Cl);se(this,"pointer",new fe);se(this,"pinObjects",new Map);se(this,"keyLight");se(this,"quality","balanced");se(this,"selectedId",null);se(this,"pointerDownPos",{x:0,y:0});se(this,"isDragging",!1);se(this,"needsRender",!0);se(this,"shadowDirty",!0);se(this,"lastHoverCheckMs",0);se(this,"lastOcclusionCheckMs",0);se(this,"lastCamPos",new T);se(this,"camAnim",null);se(this,"pinsVisible",!0);se(this,"embedSelect");se(this,"rafId",0);se(this,"paused",!1);se(this,"started",!1);se(this,"lastShadowUpdateMs",0);se(this,"resizeObs");se(this,"lastTimeMs",performance.now());se(this,"fpsSmooth",60);se(this,"onSelectPart");se(this,"onHoverPart");se(this,"onFrameTick");se(this,"onCameraManualMove");se(this,"handleVisibilityChange",()=>{this.started&&(document.hidden?this.rafId&&(cancelAnimationFrame(this.rafId),this.rafId=0):!this.paused&&!this.rafId&&(this.lastTimeMs=performance.now(),this.needsRender=!0,this.scheduleNextFrame()))});se(this,"handleResize",()=>{const e=this.container.clientWidth||window.innerWidth,t=this.container.clientHeight||window.innerHeight;this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t),this.labelRenderer.setSize(e,t),this.requestRender()});se(this,"animate",()=>{var o;if(this.rafId=0,this.paused||document.hidden)return;this.rafId=requestAnimationFrame(this.animate);const e=performance.now(),t=Math.min(.05,Math.max(.001,(e-this.lastTimeMs)/1e3));this.lastTimeMs=e;const n=this.mixer.hasActiveAnimation(),s=!!(this.camAnim&&this.camAnim.active),r=this.controls.update();if(!n&&!s&&!r&&!this.needsRender)return;t>.001&&(this.fpsSmooth=Ct.lerp(this.fpsSmooth,1/t,.12));const a=this.mixer.update(t);if(a&&!this.embedSelect&&e-this.lastShadowUpdateMs>100&&(this.shadowDirty=!0),this.pinsVisible&&!this.embedSelect){const l=this.mixer.state.explodeRatio;this.pinObjects.forEach((c,h)=>{c.obj.position.copy(c.basePos).addScaledVector(c.offset,l);const u=h==="fluid_coupling"&&!this.mixer.state.fluidCouplingVisible||h==="separate_hydraulic_unit"&&!this.mixer.state.separateUnitVisible;c.obj.visible=!u}),e-this.lastOcclusionCheckMs>150&&(this.lastCamPos.distanceToSquared(this.camera.position)>.003||a)&&(this.lastOcclusionCheckMs=e,this.lastCamPos.copy(this.camera.position),this.updatePinOcclusion())}if(this.camAnim&&this.camAnim.active){this.camAnim.t=Math.min(1,this.camAnim.t+t*2.4);const l=1-Math.pow(1-this.camAnim.t,3);this.camera.position.lerpVectors(this.camAnim.fromPos,this.camAnim.toPos,l),this.controls.target.lerpVectors(this.camAnim.fromTarget,this.camAnim.toTarget,l),this.camAnim.t>=1&&(this.camAnim.active=!1)}this.quality!=="eco"&&this.shadowDirty&&(this.renderer.shadowMap.needsUpdate=!0,this.shadowDirty=!1,this.lastShadowUpdateMs=e),this.renderer.render(this.scene,this.camera),this.pinsVisible&&!this.embedSelect&&(r||s||a||this.needsRender)&&this.labelRenderer.render(this.scene,this.camera),this.needsRender=!1,e-this.lastOcclusionCheckMs>=0&&Math.floor(e/200)!==Math.floor((e-t*1e3)/200)&&((o=this.onFrameTick)==null||o.call(this,{drawCalls:this.renderer.info.render.calls,fps:Math.round(this.fpsSmooth)}))});this.container=e,this.mixer=t,this.embedSelect=!!(n!=null&&n.embedSelect);const s=e.clientWidth||window.innerWidth,r=e.clientHeight||window.innerHeight,a=7241364;this.scene.background=new it(a),this.scene.fog=new ro(a,26,54),this.camera=new qt(this.embedSelect?36:40,s/r,.1,80),this.embedSelect?this.camera.position.set(-4.45,2.75,5.05):this.camera.position.set(-4.75,3.15,5.55),this.renderer=new ag({antialias:!0,stencil:!1,powerPreference:"high-performance"}),this.renderer.setSize(s,r),this.renderer.toneMapping=Kl,this.renderer.toneMappingExposure=1.08,e.appendChild(this.renderer.domElement);const o=new Ba(this.renderer);this.scene.environment=o.fromScene(new U0,.04).texture,o.dispose(),this.labelRenderer=new k0,this.labelRenderer.setSize(s,r),this.labelRenderer.domElement.style.position="absolute",this.labelRenderer.domElement.style.top="0",this.labelRenderer.domElement.style.left="0",this.labelRenderer.domElement.style.pointerEvents="none",e.appendChild(this.labelRenderer.domElement),this.controls=new b0(this.camera,this.renderer.domElement),this.controls.target.set(this.embedSelect?-.1:-.2,1,this.embedSelect?.08:.15),this.controls.enableDamping=!0,this.controls.dampingFactor=.08,this.controls.minDistance=1.6,this.controls.maxDistance=24,this.controls.maxPolarAngle=Math.PI*.49,this.controls.autoRotate=this.embedSelect,this.controls.autoRotateSpeed=1.15,this.controls.update(),this.setupLighting(),this.setupFloor(),this.scene.add(this.mixer.root),this.buildCalloutPins(),this.embedSelect&&this.setPinsVisible(!1),this.setQuality((this.embedSelect,"balanced")),this.embedSelect&&this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),this.bindEvents()}setupLighting(){const e=new Bg(16317180,6583435,.9);this.scene.add(e),this.keyLight=new Ks(16775920,1.95),this.keyLight.position.set(5.5,8.5,5.5),this.keyLight.castShadow=!0,this.keyLight.shadow.camera.near=1,this.keyLight.shadow.camera.far=22;const t=4.2;this.keyLight.shadow.camera.left=-t,this.keyLight.shadow.camera.right=t,this.keyLight.shadow.camera.top=t,this.keyLight.shadow.camera.bottom=-t,this.keyLight.shadow.bias=-5e-4,this.scene.add(this.keyLight);const n=new Ks(12573694,.8);n.position.set(-5.5,4,-4.5),this.scene.add(n);const s=new Ks(14870768,.85);s.position.set(-1.5,-2.5,-1.5),this.scene.add(s);const r=new kc(16775920,1.9,5);r.position.set(.25,2.1,.35),this.scene.add(r)}setupFloor(){const e=new ys(18,48),t=new et({color:3687252,roughness:.92,metalness:.06}),n=new D(e,t);n.rotation.x=-Math.PI/2,n.receiveShadow=!0,this.scene.add(n);const s=new Hg(18,36,2502719,3160909);if(s.position.y=.002,this.scene.add(s),this.embedSelect){const r=new D(new cr(2.28,2.33,64),new fs({color:3718648,transparent:!0,opacity:.55,side:Mt}));r.rotation.x=-Math.PI/2,r.position.y=.004,this.scene.add(r);const a=new D(new cr(2.65,2.67,64),new fs({color:16777215,transparent:!0,opacity:.3,side:Mt}));a.rotation.x=-Math.PI/2,a.position.y=.004,this.scene.add(a);const o=new Ks(6333946,.65);o.position.set(4.5,2.6,-5.2),this.scene.add(o)}}buildCalloutPins(){for(const e of Pt){const t=document.createElement("button");t.type="button",t.className="callout-pin",t.textContent=String(e.calloutNumber),t.setAttribute("aria-label",`Pin ${e.calloutNumber}`),t.style.pointerEvents="auto",t.addEventListener("pointerdown",r=>r.stopPropagation()),t.addEventListener("click",r=>{var a;r.stopPropagation(),(a=this.onSelectPart)==null||a.call(this,e.id)});const n=new N0(t),s=new T(...e.pinAnchor);n.position.copy(s),this.scene.add(n),this.pinObjects.set(e.id,{obj:n,el:t,basePos:s,offset:new T(...e.explodeOffset)})}}setQuality(e){var t,n;this.quality=e,e==="eco"?(this.renderer.setPixelRatio(1),this.renderer.shadowMap.enabled=!1,this.keyLight.castShadow=!1):e==="balanced"?(this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.25)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=ja,this.renderer.shadowMap.autoUpdate=!1,this.keyLight.castShadow=!0,this.keyLight.shadow.mapSize.x!==1024&&(this.keyLight.shadow.mapSize.set(1024,1024),(t=this.keyLight.shadow.map)==null||t.dispose(),this.keyLight.shadow.map=null)):(this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Yl,this.renderer.shadowMap.autoUpdate=!1,this.keyLight.castShadow=!0,this.keyLight.shadow.mapSize.x!==2048&&(this.keyLight.shadow.mapSize.set(2048,2048),(n=this.keyLight.shadow.map)==null||n.dispose(),this.keyLight.shadow.map=null)),this.shadowDirty=!0,this.requestRender()}requestRender(e=!1){this.needsRender=!0,this.lastOcclusionCheckMs=0,this.lastCamPos.set(999,999,999),e&&(this.shadowDirty=!0)}setPinsVisible(e){this.pinsVisible=e,this.labelRenderer.domElement.style.display=e?"block":"none",this.pinObjects.forEach(t=>{t.obj.visible=e}),this.requestRender()}updatePinSelection(e){this.selectedId=e,this.pinObjects.forEach(({el:t},n)=>{t.classList.toggle("active",n===e)}),this.requestRender()}updatePinReviewed(e){this.pinObjects.forEach(({el:t},n)=>{t.classList.toggle("reviewed",e.has(n))})}flyTo(e,t){this.camAnim={active:!0,fromPos:this.camera.position.clone(),toPos:new T(...e),fromTarget:this.controls.target.clone(),toTarget:new T(...t),t:0},this.requestRender()}updatePinOcclusion(){const e=this.camera.position,t=this.mixer.state.viewMode==="xray"||this.mixer.state.explodeRatio>.15;this.pinObjects.forEach((n,s)=>{if(n.el.style.display==="none")return;if(t||s===this.selectedId){n.el.classList.remove("occluded");return}const r=n.obj.position.clone().sub(e),a=r.length();if(a<.2)return;this.occlusionRaycaster.set(e,r.normalize()),this.occlusionRaycaster.far=a-.18;const l=this.occlusionRaycaster.intersectObjects(this.mixer.occluderMeshes,!1).some(c=>c.object.visible&&c.object.userData.partId!==s);n.el.classList.toggle("occluded",l)})}pickPartAt(e,t){const n=this.renderer.domElement.getBoundingClientRect();this.pointer.x=(e-n.left)/n.width*2-1,this.pointer.y=-((t-n.top)/n.height)*2+1,this.raycaster.setFromCamera(this.pointer,this.camera);const s=this.raycaster.intersectObjects(this.mixer.root.children,!0);for(const r of s){if(!r.object.visible)continue;const a=r.object.userData.partId;if(a)return a}return null}bindEvents(){const e=this.renderer.domElement;this.controls.addEventListener("change",()=>{this.needsRender=!0}),e.addEventListener("pointerdown",t=>{var n;this.isDragging=!0,this.pointerDownPos={x:t.clientX,y:t.clientY},this.camAnim=null,(n=this.onCameraManualMove)==null||n.call(this),this.needsRender=!0}),e.addEventListener("wheel",()=>{var t;this.camAnim=null,(t=this.onCameraManualMove)==null||t.call(this),this.needsRender=!0},{passive:!0}),e.addEventListener("pointermove",t=>{var a;if(this.embedSelect||this.isDragging)return;const n=performance.now();if(n-this.lastHoverCheckMs<40)return;this.lastHoverCheckMs=n;const s=this.pickPartAt(t.clientX,t.clientY),r=this.mixer.hoveredPartId;this.mixer.setHoveredPart(s),r!==s&&(this.needsRender=!0),e.style.cursor=s?"pointer":"grab",(a=this.onHoverPart)==null||a.call(this,s,t.clientX,t.clientY)}),e.addEventListener("pointerup",t=>{var r;this.isDragging=!1;const n=t.clientX-this.pointerDownPos.x,s=t.clientY-this.pointerDownPos.y;if(Math.hypot(n,s)<5){const a=this.pickPartAt(t.clientX,t.clientY);(r=this.onSelectPart)==null||r.call(this,a),this.needsRender=!0}}),e.addEventListener("pointerleave",()=>{var t;this.isDragging=!1,this.mixer.setHoveredPart(null),(t=this.onHoverPart)==null||t.call(this,null,0,0),this.needsRender=!0}),window.addEventListener("resize",this.handleResize),document.addEventListener("visibilitychange",this.handleVisibilityChange),typeof ResizeObserver<"u"&&(this.resizeObs=new ResizeObserver(()=>this.handleResize()),this.resizeObs.observe(this.container))}setPaused(e){this.paused!==e&&(this.paused=e,e?this.rafId&&(cancelAnimationFrame(this.rafId),this.rafId=0):this.started&&!document.hidden&&!this.rafId&&(this.lastTimeMs=performance.now(),this.needsRender=!0,this.scheduleNextFrame()))}renderOnce(){this.controls.update(),this.quality!=="eco"&&this.shadowDirty&&(this.renderer.shadowMap.needsUpdate=!0,this.shadowDirty=!1),this.renderer.render(this.scene,this.camera),this.pinsVisible&&!this.embedSelect&&this.labelRenderer.render(this.scene,this.camera),this.needsRender=!1}scheduleNextFrame(){!this.rafId&&!this.paused&&!document.hidden&&(this.rafId=requestAnimationFrame(this.animate))}start(){this.started=!0,this.lastTimeMs=performance.now(),this.scheduleNextFrame()}dispose(){var e;this.started=!1,cancelAnimationFrame(this.rafId),this.rafId=0,window.removeEventListener("resize",this.handleResize),document.removeEventListener("visibilitychange",this.handleVisibilityChange),(e=this.resizeObs)==null||e.disconnect(),this.controls.dispose(),this.renderer.dispose()}}const uo="asahi3d_lang",qa=new Set;function F0(){try{const e=new URLSearchParams(window.location.search).get("lang");if(e==="en"||e==="id")return e}catch{}try{const i=window.localStorage.getItem(uo);if(i==="en"||i==="id")return i}catch{}return"id"}let _s=F0();const Bc={id:{pageTitle:"TEKA THZ 4500 A — Pelatih Mixer Interaktif 3D",brandSub:"4.500 L · 110 kW",ariaCamera:"Kamera",ariaRenderMode:"Mode Tampilan",ariaLanguage:"Bahasa",presets:{overview:"Ikhtisar",inside:"Dalam",underside:"Bawah",discharge:"Pintu",top:"Atas"},viewSolid:"Solid",viewOpenHood:"Tudung Terbuka",viewXray:"X-Ray",pinsTitle:"Tampilkan/sembunyikan pin penanda 3D (P)",pinsOn:"Pin AKTIF",pinsOff:"Pin MATI",panelTitle:"Tampilkan/sembunyikan panel (])",panelBtn:"Panel",ctrlDrive:"Penggerak",btnRun:"Jalankan",btnStop:"Hentikan",interlock:"INTERLOCK",ctrlFoldingHood:"Tudung Lipat",chkHatch:"Palka",ctrlDischargeGate:"Pintu Pembuangan",gateClosed:"TERTUTUP",gatePartial:"SEBAGIAN",gateOpen:"TERBUKA",ctrlLoad:"Muatan",chkConcreteBatch:"Adonan beton",tabParts:"Komponen",tabDisplay:"Tampilan",searchPlaceholder:"Cari rakitan, Gbr., spesifikasi...",catAll:"Semua",catTank:"Tangki",catHood:"Tudung",catRotor:"Rotor",catDrive:"Penggerak",catDischarge:"Pintu",detailsCta:"Detail",optViewExplode:"Mode Tampilan & Bongkar",lblExplode:"Tampilan Bongkar",optAppearanceQuality:"Tampilan & Kualitas",lblPaintFinish:"Warna Cat",paintModern:"Abu-Abu Pabrik (7035)",paintClassic:"Oranye TEKA (2004)",paintBlue:"Biru Pabrik (5015)",lblShadowQuality:"Kualitas Bayangan",qualEco:"Hemat (Baterai)",qualBalanced:"Seimbang",qualHigh:"Tinggi (2K)",chkShowPins:"Tampilkan Pin Penanda 3D",optCutaways:"Mode Potongan Inspeksi",chkRotorCover:"Penutup Debu Rotor",chkHideGuard:"Sembunyikan Pelindung Kopling",chkCardanDoor:"Buka Pintu Pelumasan Kardan",chkDisGhost:"Pelindung Pembuangan Transparan",optEquipment:"Opsi Peralatan",chkVoith:"Kopling Turbo Voith",chkSepUnit:"Unit Hidraulik Terpisah (#12)",chkWetConcrete:"Adonan Beton Basah 3,0 m³",chkSubframe:"Gelagar Rangka Penopang Pabrik",backAllParts:"Semua Komponen",prevTitle:"Sebelumnya",nextTitle:"Berikutnya",btnFocusView:"Fokus Tampilan",btnIsolate:"Isolasi",btnShowAll:"Tampilkan Semua",subTabSpecs:"Spesifikasi",subTabService:"Perawatan & Keselamatan",secOverview:"Ringkasan",secTechSpecs:"Spesifikasi Teknis",secMaintChecklist:"Daftar Periksa Perawatan",secSafetyProtocol:"Protokol Keselamatan"},en:{pageTitle:"TEKA THZ 4500 A — 3D Interactive Mixer Trainer",brandSub:"4,500 L · 110 kW",ariaCamera:"Camera",ariaRenderMode:"Render mode",ariaLanguage:"Language",presets:{overview:"Overview",inside:"Inside",underside:"Under",discharge:"Gate",top:"Top"},viewSolid:"Solid",viewOpenHood:"Open Hood",viewXray:"X-Ray",pinsTitle:"Toggle 3D callout pins (P)",pinsOn:"Pins ON",pinsOff:"Pins OFF",panelTitle:"Toggle panel (])",panelBtn:"Panel",ctrlDrive:"Drive",btnRun:"Run",btnStop:"Stop",interlock:"INTERLOCK",ctrlFoldingHood:"Folding Hood",chkHatch:"Hatch",ctrlDischargeGate:"Discharge Gate",gateClosed:"CLOSED",gatePartial:"PARTIAL",gateOpen:"OPEN",ctrlLoad:"Load",chkConcreteBatch:"Concrete batch",tabParts:"Parts",tabDisplay:"Display",searchPlaceholder:"Search assemblies, Fig., spec...",catAll:"All",catTank:"Tank",catHood:"Hood",catRotor:"Rotor",catDrive:"Drive",catDischarge:"Gate",detailsCta:"Details",optViewExplode:"View Mode & Explode",lblExplode:"Explode",optAppearanceQuality:"Appearance & Quality",lblPaintFinish:"Paint Finish",paintModern:"Factory Grey (7035)",paintClassic:"TEKA Orange (2004)",paintBlue:"Plant Blue (5015)",lblShadowQuality:"Shadow Quality",qualEco:"Eco (Battery)",qualBalanced:"Balanced",qualHigh:"High (2K)",chkShowPins:"Show 3D Callout Pins",optCutaways:"Inspection Cutaways",chkRotorCover:"Rotor Dust Cover",chkHideGuard:"Hide Coupling Guard",chkCardanDoor:"Open Cardan Grease Door",chkDisGhost:"Ghost Discharge Protector",optEquipment:"Equipment Options",chkVoith:"Voith Turbo Coupling",chkSepUnit:"Separate Hydraulic Unit (#12)",chkWetConcrete:"3.0 m³ Wet Concrete Batch",chkSubframe:"Plant Subframe Girders",backAllParts:"All Parts",prevTitle:"Previous",nextTitle:"Next",btnFocusView:"Focus View",btnIsolate:"Isolate",btnShowAll:"Show All",subTabSpecs:"Specifications",subTabService:"Maintenance & Safety",secOverview:"Overview",secTechSpecs:"Technical Specifications",secMaintChecklist:"Maintenance Checklist",secSafetyProtocol:"Safety Protocol"}};function zc(i){document.documentElement.lang=i,document.title=Bc[i].pageTitle}zc(_s);function O0(){return _s}function Nn(i=_s){return Bc[i]}function fo(i){var t;const e=i!==_s;_s=i;try{window.localStorage.setItem(uo,i)}catch{}if(zc(i),e){try{(t=window.parent)==null||t.postMessage({type:"asahi3d:langChanged",lang:i},"*")}catch{}qa.forEach(n=>n(i))}}function B0(i){return qa.add(i),()=>{qa.delete(i)}}window.addEventListener("message",i=>{const e=i.data;!e||typeof e!="object"||e.type==="asahi3d:setLang"&&(e.lang==="id"||e.lang==="en")&&fo(e.lang)});window.addEventListener("storage",i=>{i.key===uo&&(i.newValue==="id"||i.newValue==="en")&&fo(i.newValue)});class z0{constructor(e,t,n){se(this,"root");se(this,"mixer");se(this,"studio");se(this,"wbTab","parts");se(this,"subTab","specs");se(this,"catFilter","all");se(this,"selectedId","tank_frame");se(this,"isolatedId",null);se(this,"activePresetId","overview");se(this,"searchTerm","");se(this,"pinsVisible",!0);se(this,"wbCollapsed",!1);se(this,"detailOpen",!1);se(this,"lang",O0());se(this,"lastRpmText","");se(this,"lastInterlock",!1);se(this,"lastRunning",null);se(this,"tooltipEl");se(this,"rpmReadoutEl");se(this,"interlockBannerEl");se(this,"partsPaneEl");se(this,"partListEl");se(this,"dirActiveBarEl");se(this,"inspectorEl");se(this,"gateStatusEl");se(this,"runBtnEl");this.root=e,this.mixer=t,this.studio=n,document.body.classList.remove("wb-collapsed"),this.renderShell(),this.bindStudioCallbacks(),this.bindKeyboardShortcuts(),B0(s=>this.applyLanguage(s)),this.selectPart("tank_frame",!1,!1)}renderShell(){const e=Nn(this.lang),t=[{id:"all",label:e.catAll},{id:"tank",label:e.catTank},{id:"hood",label:e.catHood},{id:"rotor",label:e.catRotor},{id:"drive",label:e.catDrive},{id:"discharge",label:e.catDischarge}];this.root.innerHTML=`
      <div class="hud-shell">
        <header class="app-bar">
          <div class="ab-brand">
            <span class="brand-title">TEKA THZ 4500 A</span>
            <span class="ab-divider"></span>
            <span class="brand-sub" id="lbl-brand-sub">${e.brandSub}</span>
          </div>

          <div class="ab-center">
            <div class="seg-group" id="grp-camera" role="group" aria-label="${e.ariaCamera}">
              ${ea.map(n=>`<button type="button" class="cam-btn ${n.id==="overview"?"active":""}" data-preset="${n.id}">${e.presets[n.id]??n.label}</button>`).join("")}
            </div>
            <div class="seg-group" id="grp-render" role="group" aria-label="${e.ariaRenderMode}">
              <button type="button" class="cam-btn active" data-view="solid">${e.viewSolid}</button>
              <button type="button" class="cam-btn" data-view="open_hood">${e.viewOpenHood}</button>
              <button type="button" class="cam-btn" data-view="xray">${e.viewXray}</button>
            </div>
          </div>

          <div class="ab-right">
            <div class="seg-group lang-toggle" id="grp-lang" role="group" aria-label="${e.ariaLanguage}">
              <button type="button" class="lang-btn ${this.lang==="id"?"active":""}" data-lang="id">ID</button>
              <button type="button" class="lang-btn ${this.lang==="en"?"active":""}" data-lang="en">EN</button>
            </div>
            <button type="button" class="ab-btn active" id="btn-pins-toggle" title="${e.pinsTitle}">
              <span class="ab-btn-pin-dot"></span><span id="lbl-pins-btn">${e.pinsOn}</span>
            </button>
            <button type="button" class="ab-btn active" id="btn-wb-expand" title="${e.panelTitle}">
              <span class="ab-btn-icon"></span><span id="lbl-panel-btn">${e.panelBtn}</span>
            </button>
          </div>
        </header>

        <div class="stage-zone">
          <div class="ctrl-bar">
            <div class="cb-group">
              <span class="cb-label" id="lbl-ctrl-drive">${e.ctrlDrive}</span>
              <div class="cb-row">
                <button type="button" id="btn-run" class="run-btn">${e.btnRun}</button>
                <div class="rpm-readout"><span id="lbl-rpm">0.0</span><small>RPM</small></div>
                <span id="interlock-banner" class="interlock-flag" style="display:none">${e.interlock}</span>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label" id="lbl-ctrl-hood">${e.ctrlFoldingHood}</span>
              <div class="cb-row">
                <label class="dock-slider">
                  <input type="range" id="rng-fold" min="0" max="65" value="0" />
                  <strong id="lbl-fold">0°</strong>
                </label>
                <label class="dock-check">
                  <input type="checkbox" id="chk-insp" /><span id="lbl-chk-hatch">${e.chkHatch}</span>
                </label>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label" id="lbl-ctrl-gate">${e.ctrlDischargeGate}</span>
              <div class="cb-row">
                <label class="dock-slider">
                  <input type="range" id="rng-dis" min="0" max="85" value="0" />
                  <strong id="lbl-dis">0°</strong>
                </label>
                <span id="gate-status" class="gate-state">${e.gateClosed}</span>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label" id="lbl-ctrl-load">${e.ctrlLoad}</span>
              <div class="cb-row">
                <label class="dock-check">
                  <input type="checkbox" id="chk-dock-concrete" /><span id="lbl-chk-concrete-dock">${e.chkConcreteBatch}</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <aside class="workbench">
          <div class="wb-header">
            <div class="wb-tabs">
              <button type="button" class="wb-tab active" data-wbtab="parts"><span id="lbl-tab-parts">${e.tabParts}</span> <span class="wb-count">${Pt.length}</span></button>
              <button type="button" class="wb-tab" data-wbtab="display"><span id="lbl-tab-display">${e.tabDisplay}</span></button>
            </div>
          </div>

          <div class="wb-pane" id="wbpane-parts">
            <div class="dir-section">
              <div class="dir-controls">
                <input type="search" id="part-search" placeholder="${e.searchPlaceholder}" />
                <div class="cat-row">
                  ${t.map(n=>`<button type="button" class="cat-pill ${n.id==="all"?"active":""}" data-cat="${n.id}">${n.label}</button>`).join("")}
                </div>
              </div>
              <div class="parts-list" id="parts-list"></div>
              <button type="button" class="dir-active-bar" id="dir-active-bar" style="display:none"></button>
            </div>

            <div class="insp-section" id="inspector-content"></div>
          </div>

          <div class="wb-pane" id="wbpane-display" style="display:none">
            <div class="settings-scroll">
              <div class="opt-group">
                <div class="opt-title" id="lbl-opt-view">${e.optViewExplode}</div>
                <div class="seg-row">
                  <button type="button" data-view="solid" class="active">${e.viewSolid}</button>
                  <button type="button" data-view="open_hood">${e.viewOpenHood}</button>
                  <button type="button" data-view="xray">${e.viewXray}</button>
                </div>
                <label class="wb-slider-row">
                  <span><em class="slider-lbl-text" id="lbl-explode-title">${e.lblExplode}</em> <strong id="lbl-explode">0%</strong></span>
                  <input type="range" id="rng-explode" min="0" max="100" value="0" />
                </label>
              </div>

              <div class="opt-group">
                <div class="opt-title" id="lbl-opt-appearance">${e.optAppearanceQuality}</div>
                <label class="select-row">
                  <span id="lbl-paint-finish">${e.lblPaintFinish}</span>
                  <select id="sel-paint">
                    <option value="teka_modern" selected>${e.paintModern}</option>
                    <option value="teka_classic">${e.paintClassic}</option>
                    <option value="plant_blue">${e.paintBlue}</option>
                  </select>
                </label>
                <label class="select-row">
                  <span id="lbl-shadow-quality">${e.lblShadowQuality}</span>
                  <select id="sel-quality">
                    <option value="eco">${e.qualEco}</option>
                    <option value="balanced" selected>${e.qualBalanced}</option>
                    <option value="high">${e.qualHigh}</option>
                  </select>
                </label>
                <label class="chk-row"><input type="checkbox" id="chk-pins" checked /><span id="lbl-chk-pins">${e.chkShowPins}</span></label>
              </div>

              <div class="opt-group">
                <div class="opt-title" id="lbl-opt-cutaways">${e.optCutaways}</div>
                <label class="chk-row"><input type="checkbox" id="chk-cover" checked /><span id="lbl-chk-cover">${e.chkRotorCover}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-hideguard" /><span id="lbl-chk-hideguard">${e.chkHideGuard}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-cardan" /><span id="lbl-chk-cardan">${e.chkCardanDoor}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-disghost" /><span id="lbl-chk-disghost">${e.chkDisGhost}</span></label>
              </div>

              <div class="opt-group">
                <div class="opt-title" id="lbl-opt-equipment">${e.optEquipment}</div>
                <label class="chk-row"><input type="checkbox" id="chk-coupling" checked /><span id="lbl-chk-coupling">${e.chkVoith}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-sepunit" checked /><span id="lbl-chk-sepunit">${e.chkSepUnit}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-concrete" /><span id="lbl-chk-concrete">${e.chkWetConcrete}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-stand" /><span id="lbl-chk-stand">${e.chkSubframe}</span></label>
              </div>
            </div>
          </div>

        </aside>

        <div id="hover-tooltip" class="hover-tooltip" style="display:none"></div>
      </div>
    `,this.tooltipEl=this.root.querySelector("#hover-tooltip"),this.rpmReadoutEl=this.root.querySelector("#lbl-rpm"),this.interlockBannerEl=this.root.querySelector("#interlock-banner"),this.partsPaneEl=this.root.querySelector("#wbpane-parts"),this.partListEl=this.root.querySelector("#parts-list"),this.dirActiveBarEl=this.root.querySelector("#dir-active-bar"),this.inspectorEl=this.root.querySelector("#inspector-content"),this.gateStatusEl=this.root.querySelector("#gate-status"),this.runBtnEl=this.root.querySelector("#btn-run"),this.dirActiveBarEl.addEventListener("click",()=>{this.selectedId&&this.setDetailOpen(!0)}),this.renderPartsList(),this.bindUIEvents()}bindStudioCallbacks(){this.studio.onSelectPart=e=>{e?(this.wbCollapsed&&this.setWorkbenchCollapsed(!1),this.wbTab!=="parts"&&this.setWorkbenchTab("parts"),this.selectPart(e,!1,!0)):(this.selectedId=null,this.mixer.setSelectedPart(null),this.studio.updatePinSelection(null),this.setDetailOpen(!1),this.renderPartsList())},this.studio.onHoverPart=(e,t,n)=>{if(!e||!this.pinsVisible){this.tooltipEl.style.display="none";return}const s=Pt.find(a=>a.id===e);if(!s)return;const r=es(s,this.lang);this.tooltipEl.textContent=`${r.calloutNumber}. ${r.name}`,this.tooltipEl.style.display="block",this.tooltipEl.style.left=`${Math.min(t+12,window.innerWidth-260)}px`,this.tooltipEl.style.top=`${Math.min(n+12,window.innerHeight-40)}px`},this.studio.onCameraManualMove=()=>{this.activePresetId&&(this.activePresetId=null,this.syncPresetButtons())},this.studio.onFrameTick=()=>{const e=this.mixer.state.rpm.toFixed(1);e!==this.lastRpmText&&(this.lastRpmText=e,this.rpmReadoutEl.textContent=e);const t=this.mixer.state.interlockTripped;t!==this.lastInterlock&&(this.lastInterlock=t,this.interlockBannerEl.style.display=t?"inline-block":"none");const n=this.mixer.state.running;if(n!==this.lastRunning){this.lastRunning=n;const s=Nn(this.lang);this.runBtnEl.textContent=n?s.btnStop:s.btnRun,this.runBtnEl.classList.toggle("running",n)}}}bindUIEvents(){var u,d,f;this.root.querySelectorAll("[data-lang]").forEach(m=>{m.addEventListener("click",()=>{const _=m.dataset.lang;(_==="id"||_==="en")&&fo(_)})}),this.root.querySelectorAll("[data-wbtab]").forEach(m=>{m.addEventListener("click",()=>{this.setWorkbenchTab(m.dataset.wbtab)})}),this.root.querySelectorAll("[data-cat]").forEach(m=>{m.addEventListener("click",()=>{this.catFilter=m.dataset.cat,this.root.querySelectorAll("[data-cat]").forEach(_=>{_.classList.toggle("active",_.dataset.cat===this.catFilter)}),this.renderPartsList()})}),this.root.querySelectorAll("[data-preset]").forEach(m=>{m.addEventListener("click",()=>{this.applyCameraPreset(m.dataset.preset)})}),(u=this.root.querySelector("#btn-wb-collapse"))==null||u.addEventListener("click",()=>{this.setWorkbenchCollapsed(!0)}),(d=this.root.querySelector("#btn-wb-expand"))==null||d.addEventListener("click",()=>{this.setWorkbenchCollapsed(!this.wbCollapsed)}),this.root.querySelectorAll("[data-view]").forEach(m=>{m.addEventListener("click",()=>{this.setViewMode(m.dataset.view)})});const e=this.root.querySelector("#sel-paint");e.addEventListener("change",()=>{this.mixer.setPaintTheme(e.value),this.studio.requestRender()});const t=this.root.querySelector("#sel-quality");t.addEventListener("change",()=>{this.studio.setQuality(t.value)});const n=this.root.querySelector("#rng-explode"),s=this.root.querySelector("#lbl-explode");n.addEventListener("input",()=>{const m=Number(n.value);s.textContent=`${m}%`,this.mixer.state.explodeRatio=m/100,this.studio.requestRender(!0)});const r=(m,_)=>{const g=this.root.querySelector(m);g.addEventListener("change",()=>{_(g.checked),this.studio.requestRender(!0)})},a=m=>{this.pinsVisible=m;const _=Nn(this.lang),g=this.root.querySelector("#btn-pins-toggle"),p=this.root.querySelector("#lbl-pins-btn"),A=this.root.querySelector("#chk-pins");g==null||g.classList.toggle("active",m),p&&(p.textContent=m?_.pinsOn:_.pinsOff),A&&(A.checked=m),this.studio.setPinsVisible(m)};r("#chk-pins",a),(f=this.root.querySelector("#btn-pins-toggle"))==null||f.addEventListener("click",()=>{a(!this.pinsVisible),this.studio.requestRender(!0)}),r("#chk-cover",m=>{this.mixer.state.rotorCoverVisible=m,this.mixer.applyVisibilityToggles()}),r("#chk-coupling",m=>{this.mixer.state.fluidCouplingVisible=m,this.mixer.applyVisibilityToggles()}),r("#chk-hideguard",m=>{this.mixer.state.couplingGuardVisible=!m,this.mixer.applyVisibilityToggles()}),r("#chk-sepunit",m=>{this.mixer.state.separateUnitVisible=m,this.mixer.applyVisibilityToggles()}),r("#chk-stand",m=>{this.mixer.state.supportStandVisible=m,this.mixer.applyVisibilityToggles()}),r("#chk-cardan",m=>{this.mixer.state.cardanGuardOpen=m}),r("#chk-disghost",m=>{this.mixer.state.dischargeProtectorGhost=m,this.mixer.refreshMaterials()});const o=m=>{this.mixer.state.concreteBatchVisible=m,this.root.querySelector("#chk-concrete").checked=m,this.root.querySelector("#chk-dock-concrete").checked=m,this.mixer.applyVisibilityToggles()};r("#chk-concrete",o),r("#chk-dock-concrete",o);const l=this.root.querySelector("#part-search");l.addEventListener("input",()=>{this.searchTerm=l.value.trim().toLowerCase(),this.renderPartsList()}),this.runBtnEl.addEventListener("click",()=>{this.mixer.toggleRunning(),this.studio.requestRender()});const c=this.root.querySelector("#rng-fold");c.addEventListener("input",()=>{this.setFoldingDeg(Number(c.value))}),r("#chk-insp",m=>{this.mixer.state.inspectionOpen=m});const h=this.root.querySelector("#rng-dis");h.addEventListener("input",()=>{this.setDischargeDeg(Number(h.value))})}bindKeyboardShortcuts(){window.addEventListener("keydown",e=>{var n,s;const t=(n=e.target)==null?void 0:n.tagName;if(!(t==="INPUT"||t==="SELECT"||t==="TEXTAREA"))if(e.key==="Escape"&&this.isolatedId){if(this.isolatedId=null,this.mixer.setIsolatedPart(null),this.selectedId){const r=Pt.find(a=>a.id===this.selectedId);r&&this.renderInspector(r)}this.studio.requestRender()}else if(e.key===" ")e.preventDefault(),this.mixer.toggleRunning(),this.studio.requestRender();else if(e.key.toLowerCase()==="p"){const r=!this.pinsVisible;this.pinsVisible=r;const a=Nn(this.lang);(s=this.root.querySelector("#btn-pins-toggle"))==null||s.classList.toggle("active",r);const o=this.root.querySelector("#lbl-pins-btn");o&&(o.textContent=r?a.pinsOn:a.pinsOff);const l=this.root.querySelector("#chk-pins");l&&(l.checked=r),this.studio.setPinsVisible(r)}else if(["1","2","3","4","5"].includes(e.key)){const r=ea[Number(e.key)-1];r&&this.applyCameraPreset(r.id)}else e.key==="ArrowLeft"?this.stepPart(-1):e.key==="ArrowRight"?this.stepPart(1):e.key==="]"&&this.setWorkbenchCollapsed(!this.wbCollapsed)})}applyLanguage(e){var l,c,h,u,d;this.lang=e;const t=Nn(e),n=(f,m)=>{const _=this.root.querySelector(f);_&&(_.textContent=m)};this.root.querySelectorAll("[data-lang]").forEach(f=>{f.classList.toggle("active",f.dataset.lang===e)}),n("#lbl-brand-sub",t.brandSub),(l=this.root.querySelector("#grp-camera"))==null||l.setAttribute("aria-label",t.ariaCamera),(c=this.root.querySelector("#grp-render"))==null||c.setAttribute("aria-label",t.ariaRenderMode),(h=this.root.querySelector("#grp-lang"))==null||h.setAttribute("aria-label",t.ariaLanguage),this.root.querySelectorAll("[data-preset]").forEach(f=>{const m=f.dataset.preset;m&&t.presets[m]&&(f.textContent=t.presets[m])}),this.root.querySelectorAll("[data-view]").forEach(f=>{f.dataset.view==="solid"?f.textContent=t.viewSolid:f.dataset.view==="open_hood"?f.textContent=t.viewOpenHood:f.dataset.view==="xray"&&(f.textContent=t.viewXray)}),(u=this.root.querySelector("#btn-pins-toggle"))==null||u.setAttribute("title",t.pinsTitle),n("#lbl-pins-btn",this.pinsVisible?t.pinsOn:t.pinsOff),(d=this.root.querySelector("#btn-wb-expand"))==null||d.setAttribute("title",t.panelTitle),n("#lbl-panel-btn",t.panelBtn),n("#lbl-ctrl-drive",t.ctrlDrive),this.runBtnEl.textContent=this.mixer.state.running?t.btnStop:t.btnRun,n("#interlock-banner",t.interlock),n("#lbl-ctrl-hood",t.ctrlFoldingHood),n("#lbl-chk-hatch",t.chkHatch),n("#lbl-ctrl-gate",t.ctrlDischargeGate),this.updateGateStatusText(this.mixer.state.dischargeDeg),n("#lbl-ctrl-load",t.ctrlLoad),n("#lbl-chk-concrete-dock",t.chkConcreteBatch),n("#lbl-tab-parts",t.tabParts),n("#lbl-tab-display",t.tabDisplay);const s=this.root.querySelector("#part-search");s&&(s.placeholder=t.searchPlaceholder);const r={all:t.catAll,tank:t.catTank,hood:t.catHood,rotor:t.catRotor,drive:t.catDrive,discharge:t.catDischarge};this.root.querySelectorAll("[data-cat]").forEach(f=>{const m=f.dataset.cat;m&&r[m]&&(f.textContent=r[m])}),n("#lbl-opt-view",t.optViewExplode),n("#lbl-explode-title",t.lblExplode),n("#lbl-opt-appearance",t.optAppearanceQuality),n("#lbl-paint-finish",t.lblPaintFinish);const a=this.root.querySelector("#sel-paint");if(a){const f={teka_modern:t.paintModern,teka_classic:t.paintClassic,plant_blue:t.paintBlue};Array.from(a.options).forEach(m=>{f[m.value]&&(m.textContent=f[m.value])})}n("#lbl-shadow-quality",t.lblShadowQuality);const o=this.root.querySelector("#sel-quality");if(o){const f={eco:t.qualEco,balanced:t.qualBalanced,high:t.qualHigh};Array.from(o.options).forEach(m=>{f[m.value]&&(m.textContent=f[m.value])})}if(n("#lbl-chk-pins",t.chkShowPins),n("#lbl-opt-cutaways",t.optCutaways),n("#lbl-chk-cover",t.chkRotorCover),n("#lbl-chk-hideguard",t.chkHideGuard),n("#lbl-chk-cardan",t.chkCardanDoor),n("#lbl-chk-disghost",t.chkDisGhost),n("#lbl-opt-equipment",t.optEquipment),n("#lbl-chk-coupling",t.chkVoith),n("#lbl-chk-sepunit",t.chkSepUnit),n("#lbl-chk-concrete",t.chkWetConcrete),n("#lbl-chk-stand",t.chkSubframe),this.renderPartsList(),this.selectedId){const f=Pt.find(m=>m.id===this.selectedId);f&&this.renderInspector(f)}}setWorkbenchCollapsed(e){var t;this.wbCollapsed=e,document.body.classList.toggle("wb-collapsed",e),(t=this.root.querySelector("#btn-wb-expand"))==null||t.classList.toggle("active",!e)}setDetailOpen(e){this.detailOpen=e,this.partsPaneEl.classList.toggle("detail-open",e),this.updateDirActiveBar()}updateDirActiveBar(){if(!this.dirActiveBarEl)return;if(!this.selectedId||this.detailOpen){this.dirActiveBarEl.style.display="none";return}const e=Pt.find(s=>s.id===this.selectedId);if(!e){this.dirActiveBarEl.style.display="none";return}const t=es(e,this.lang),n=Nn(this.lang);this.dirActiveBarEl.style.display="flex",this.dirActiveBarEl.innerHTML=`
      <span class="dir-active-meta">
        <span class="dir-active-num">${String(t.calloutNumber).padStart(2,"0")}</span>
        <span class="dir-active-name">${t.name}</span>
      </span>
      <span class="dir-active-cta">${n.detailsCta} &#8250;</span>
    `}setWorkbenchTab(e){if(e==="parts"&&this.wbTab==="parts"&&this.detailOpen){this.setDetailOpen(!1);return}if(this.wbTab=e,this.root.querySelectorAll("[data-wbtab]").forEach(t=>{t.classList.toggle("active",t.dataset.wbtab===e)}),this.root.querySelector("#wbpane-parts").style.display=e==="parts"?"flex":"none",this.root.querySelector("#wbpane-display").style.display=e==="display"?"flex":"none",this.studio.setPinsVisible(this.pinsVisible),this.selectedId){const t=Pt.find(n=>n.id===this.selectedId);t&&this.renderInspector(t)}this.studio.requestRender()}applyCameraPreset(e){const t=ea.find(n=>n.id===e);t&&(this.activePresetId=t.id,this.syncPresetButtons(),t.id==="inside"&&this.mixer.state.foldingDeg<20&&(this.setFoldingDeg(62),this.mixer.state.rotorCoverVisible=!1,this.mixer.applyVisibilityToggles(),this.root.querySelector("#chk-cover").checked=!1),this.studio.flyTo(t.pos,t.target))}syncPresetButtons(){this.root.querySelectorAll("[data-preset]").forEach(e=>{e.classList.toggle("active",e.dataset.preset===this.activePresetId)})}setViewMode(e){this.mixer.setViewMode(e),this.root.querySelectorAll("[data-view]").forEach(t=>{t.classList.toggle("active",t.dataset.view===e)}),this.syncHoodSlidersFromState(),this.studio.requestRender(!0)}setFoldingDeg(e){this.mixer.state.foldingDeg=e,this.mixer.enforceSafetyInterlock(),this.syncHoodSlidersFromState(),this.studio.requestRender(!0)}updateGateStatusText(e){const t=Nn(this.lang);e<=2?(this.gateStatusEl.textContent=t.gateClosed,this.gateStatusEl.className="gate-state"):e>=78?(this.gateStatusEl.textContent=t.gateOpen,this.gateStatusEl.className="gate-state open"):(this.gateStatusEl.textContent=t.gatePartial,this.gateStatusEl.className="gate-state partial")}setDischargeDeg(e){this.mixer.state.dischargeDeg=e;const t=this.root.querySelector("#rng-dis"),n=this.root.querySelector("#lbl-dis");t.value=String(e),n.textContent=`${e}°`,this.updateGateStatusText(e),this.studio.requestRender(!0)}syncHoodSlidersFromState(){const e=this.root.querySelector("#rng-fold"),t=this.root.querySelector("#lbl-fold"),n=this.root.querySelector("#chk-cover");e.value=String(this.mixer.state.foldingDeg),t.textContent=`${this.mixer.state.foldingDeg}°`,n.checked=this.mixer.state.rotorCoverVisible,this.mixer.applyVisibilityToggles()}stepPart(e){const n=((this.selectedId?Pt.findIndex(s=>s.id===this.selectedId):0)+e+Pt.length)%Pt.length;this.selectPart(Pt[n].id,!0)}focusPart(e){const t=Pt.find(n=>n.id===e);t&&(this.activePresetId=null,this.syncPresetButtons(),t.requiresOpenHood&&this.mixer.state.foldingDeg<35&&this.setViewMode("open_hood"),this.studio.flyTo(t.cameraPose.pos,t.cameraPose.target))}renderPartsList(){const e=["tank","hood","rotor","drive","discharge"],t=this.catFilter==="all"?e:[this.catFilter],n=[];for(const s of t){const r=Pt.filter(a=>{if(a.category!==s)return!1;if(!this.searchTerm)return!0;const o=es(a,this.lang);return o.name.toLowerCase().includes(this.searchTerm)||o.manualRef.toLowerCase().includes(this.searchTerm)||o.summary.toLowerCase().includes(this.searchTerm)||a.name.toLowerCase().includes(this.searchTerm)||a.manualRef.toLowerCase().includes(this.searchTerm)});if(r.length!==0){n.push(`<div class="cat-header">${Il(s,this.lang)}</div>`);for(const a of r){const o=es(a,this.lang),l=a.id===this.selectedId?"active":"";n.push(`
          <button type="button" class="part-item ${l}" data-part="${a.id}">
            <span class="num">${String(o.calloutNumber).padStart(2,"0")}</span>
            <span class="label">${o.name}</span>
            <span class="chev">&#8250;</span>
          </button>
        `)}}}this.partListEl.innerHTML=n.join(""),this.partListEl.querySelectorAll("[data-part]").forEach(s=>{s.addEventListener("click",()=>{const r=s.dataset.part;this.selectPart(r,!0,!0)})}),this.updateDirActiveBar()}selectPart(e,t,n=!0){const s=Pt.find(a=>a.id===e);if(!s)return;this.selectedId=e,this.mixer.setSelectedPart(e),this.studio.updatePinSelection(e),this.renderPartsList(),this.renderInspector(s),this.setDetailOpen(n),this.studio.requestRender();const r=this.partListEl.querySelector(`[data-part="${e}"]`);r==null||r.scrollIntoView({block:"nearest"}),t&&this.focusPart(e)}renderInspector(e){var a,o,l,c,h;const t=es(e,this.lang),n=Nn(this.lang),s=this.isolatedId===e.id,r=Pt.findIndex(u=>u.id===e.id);this.inspectorEl.innerHTML=`
      <div class="insp-nav">
        <button type="button" id="btn-back-parts" class="insp-back-btn">&#8249; ${n.backAllParts}</button>
        <div class="insp-step-group">
          <button type="button" id="btn-prev-part" class="insp-nav-arrow" title="${n.prevTitle}">&#8249;</button>
          <span class="insp-pos-label">${r+1} / ${Pt.length}</span>
          <button type="button" id="btn-next-part" class="insp-nav-arrow" title="${n.nextTitle}">&#8250;</button>
        </div>
      </div>

      <div class="insp-top">
        <div class="insp-hero-card">
          <div class="insp-header">
            <div class="insp-callout">${t.calloutNumber}</div>
            <div class="insp-titles">
              <span class="insp-cat">${Il(t.category,this.lang)}</span>
              <h2>${t.name}</h2>
              <div class="manual-ref">${t.manualRef}</div>
            </div>
          </div>

          <div class="insp-actions">
            <button type="button" id="btn-focus-part" class="small-btn primary">${n.btnFocusView}</button>
            <button type="button" id="btn-isolate-part" class="small-btn ${s?"active":""}">
              ${s?n.btnShowAll:n.btnIsolate}
            </button>
          </div>
        </div>

        <div class="sub-tabs">
          <button type="button" class="sub-tab ${this.subTab==="specs"?"active":""}" data-rtab="specs">${n.subTabSpecs}</button>
          <button type="button" class="sub-tab ${this.subTab==="service"?"active":""}" data-rtab="service">${n.subTabService}</button>
        </div>
      </div>

      <div class="insp-body">
        ${this.subTab==="specs"?`
              <div class="insp-section-label">${n.secOverview}</div>
              <div class="insp-summary-card">
                <p class="insp-summary">${t.summary}</p>
              </div>
              <div class="insp-section-label">${n.secTechSpecs}</div>
              <dl class="specs-table">
                ${t.specs.map(u=>`<dt>${u.label}</dt><dd>${u.value}</dd>`).join("")}
              </dl>
            `:`
              <div class="insp-section-label">${n.secMaintChecklist}</div>
              <div class="maint-card">
                <ul class="maint-list">
                  ${t.maintenance.map(u=>`<li>${u}</li>`).join("")}
                </ul>
              </div>
              <div class="safety-box">
                <strong>${n.secSafetyProtocol}</strong>
                <p>${t.safetyNote}</p>
              </div>
            `}
      </div>
    `,(a=this.inspectorEl.querySelector("#btn-back-parts"))==null||a.addEventListener("click",()=>{this.setDetailOpen(!1)}),(o=this.inspectorEl.querySelector("#btn-prev-part"))==null||o.addEventListener("click",()=>this.stepPart(-1)),(l=this.inspectorEl.querySelector("#btn-next-part"))==null||l.addEventListener("click",()=>this.stepPart(1)),this.inspectorEl.querySelectorAll("[data-rtab]").forEach(u=>{u.addEventListener("click",()=>{this.subTab=u.dataset.rtab,this.renderInspector(e)})}),(c=this.inspectorEl.querySelector("#btn-focus-part"))==null||c.addEventListener("click",()=>{this.focusPart(e.id)}),(h=this.inspectorEl.querySelector("#btn-isolate-part"))==null||h.addEventListener("click",()=>{this.isolatedId=this.isolatedId===e.id?null:e.id,this.mixer.setIsolatedPart(this.isolatedId),this.studio.requestRender(),this.renderInspector(e)})}}const G0=document.getElementById("app");G0.innerHTML=`
  <div id="canvas-host"></div>
  <div id="hud-host"></div>
`;const ql=document.getElementById("canvas-host"),H0=document.getElementById("hud-host"),V0=new URLSearchParams(window.location.search),W0=V0.get("embed")==="select",nt=new x0;if(W0){document.body.classList.add("embed-select");const i=new Xl(ql,nt,{embedSelect:!0});nt.state.running=!0;const e=n=>{nt.setViewMode("solid"),nt.state.inspectionOpen=!1,nt.state.dischargeDeg=0,nt.state.dischargeProtectorGhost=!1,nt.state.couplingGuardVisible=!0,nt.state.explodeRatio=0,n==="drive"?(nt.state.foldingDeg=0,nt.state.running=!0,nt.state.couplingGuardVisible=!1,nt.setSelectedPart("drive_motor"),i.controls.autoRotate=!1,i.flyTo([-3.85,1.35,2.55],[-1.35,.72,0])):n==="gear"?(nt.state.running=!1,nt.state.foldingDeg=60,nt.state.rotorCoverVisible=!1,nt.enforceSafetyInterlock(),nt.setSelectedPart("mixing_arms"),i.controls.autoRotate=!0,i.controls.autoRotateSpeed=.65,i.flyTo([-1.75,3.05,2.45],[-.08,1.12,.05])):n==="gate"?(nt.state.foldingDeg=0,nt.state.running=!1,nt.state.dischargeDeg=78,nt.state.dischargeProtectorGhost=!0,nt.setSelectedPart("discharge_slide"),i.controls.autoRotate=!1,i.flyTo([2.45,1.35,3.45],[.85,.78,1.25])):n==="safety"?(nt.state.foldingDeg=0,nt.state.running=!1,nt.state.inspectionOpen=!0,nt.setSelectedPart("inspection_flap"),i.controls.autoRotate=!1,i.flyTo([2.05,2.4,3.05],[.42,1.52,.82])):(nt.state.foldingDeg=0,nt.state.running=!0,nt.state.rotorCoverVisible=!0,nt.setSelectedPart(null),i.controls.autoRotate=!0,i.controls.autoRotateSpeed=1.15,i.flyTo([-4.45,2.75,5.05],[-.1,1,.08])),nt.applyVisibilityToggles(),i.requestRender(!0)};let t=!1;window.addEventListener("message",n=>{const s=n.data;if(!(!s||typeof s!="object"))if(s.type==="teka-preview-active")t=!!s.active,i.setPaused(!t),t&&i.requestRender(!1);else if(s.type==="teka-preview-focus")e(String(s.focus||"overview"));else if(s.type==="teka-preview-view"){const r=s.view==="open_hood"||s.view==="xray"?s.view:"solid";nt.setViewMode(r),r==="open_hood"?i.flyTo([-1.8,3.05,2.55],[0,1.1,0]):r==="xray"&&i.flyTo([-4.2,2.65,4.7],[-.1,1,.08]),nt.applyVisibilityToggles(),i.requestRender(!0)}else s.type==="teka-preview-explode"&&(nt.state.explodeRatio=Number(s.ratio)>0?.55:0,nt.setSelectedPart(null),i.requestRender(!0))}),window.addEventListener("keydown",n=>{var r;if(n.metaKey||n.ctrlKey||n.altKey||n.target instanceof HTMLInputElement||n.target instanceof HTMLTextAreaElement)return;const s=n.key.toUpperCase();["Q","E","C","X","R","ARROWLEFT","ARROWRIGHT","1","2","3","ENTER"].includes(s)&&((r=window.parent)==null||r.postMessage({type:"teka-preview-keydown",key:n.key},"*"))}),i.renderOnce(),i.start(),requestAnimationFrame(()=>{var n;t||i.setPaused(!0),(n=window.parent)==null||n.postMessage({type:"teka-preview-ready"},"*")})}else{const i=new Xl(ql,nt);new z0(H0,nt,i),i.start()}
