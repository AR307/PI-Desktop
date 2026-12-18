declare module "opencc-js" {
  interface ConverterOptions {
    from: string;
    to: string;
  }
  const OpenCC: {
    Converter(options: ConverterOptions): (text: string) => string;
  };
  export default OpenCC;
}
