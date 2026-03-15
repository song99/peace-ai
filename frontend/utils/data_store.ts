/**
 * Simple data bridge to pass large blobs (like audio Base64) between screens
 * avoiding URL length limitations in Expo Router.
 */
class DataStore {
  private static instance: DataStore;
  private soundBase64: string | null = null;
  private prayText: string | null = null;
  private templeName: string | null = null;
  private aiReply: string | null = null;

  private constructor() { }

  public static getInstance(): DataStore {
    if (!DataStore.instance) {
      DataStore.instance = new DataStore();
    }
    return DataStore.instance;
  }

  public setAudio(base64: string) {
    this.soundBase64 = base64;
  }

  public getAudio(): string | null {
    return this.soundBase64;
  }

  public setPrayText(text: string) {
    this.prayText = text;
  }

  public getPrayText(): string | null {
    return this.prayText;
  }

  public setTempleName(name: string) {
    this.templeName = name;
  }

  public getTempleName(): string | null {
    return this.templeName;
  }

  public setAiReply(reply: string) {
    this.aiReply = reply;
  }

  public getAiReply(): string | null {
    return this.aiReply;
  }

  public clear() {
    this.soundBase64 = null;
    this.prayText = null;
    this.templeName = null;
    this.aiReply = null;
  }
}

export const dataStore = DataStore.getInstance();
