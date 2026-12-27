const small = '/images/camera-720.webp 720w, /images/camera-1080.webp 1080w';

export default function CameraImage({ hero = false, alt = '' }: { hero?: boolean; alt?: string }) {
  return <picture className="camera-sources">
    <source media="(max-width:760px)" srcSet={small} sizes="100vw"/>
    <img className={hero ? 'hero-camera' : 'equipment-object'}
      srcSet={small + ', /images/camera-cutout.webp 1600w'}
      sizes="(max-width:1050px) 70vw, (max-width:1666px) 66vw, 1100px"
      src="/images/camera-cutout.webp" width={1600} height={790} alt={alt}
      loading={hero ? 'eager' : 'lazy'} decoding="async" fetchPriority={hero ? 'high' : 'auto'}/>
  </picture>;
}
