import type MessageResponse from "@/interfaces/message-response";

type DataResponse<T> = MessageResponse & {
  data: T;
};
export default DataResponse;
