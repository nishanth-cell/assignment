import cloudinary from "../config/cloudinary";

export const uploadImage = (
  buffer: Buffer,
  folder: string
): Promise<{
  secure_url: string;
  public_id: string;
}> => {

  return new Promise(
    (resolve, reject) => {

      const stream =
        cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: "image"
          },

          (error, result) => {

            if (error || !result) {
              return reject(error);
            }

            resolve({
              secure_url:
                result.secure_url,

              public_id:
                result.public_id
            });
          }
        );

      stream.end(buffer);
    }
  );
};


export const deleteImage = async (
  publicId: string
) => {

  await cloudinary.uploader.destroy(
    publicId
  );
};