// Same page as the backend's webLink (/weblink-gallery?galleryId=…), kept on
// this site so it also works on localhost and preview deployments.
export function galleryPath(galleryId) {
  return `/weblink-gallery?galleryId=${encodeURIComponent(galleryId)}`;
}
