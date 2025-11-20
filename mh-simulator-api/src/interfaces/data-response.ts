import type MessageResponse from "@/interfaces/message-response";

/**
 * Generic response wrapper that includes data payload
 * @template T - Type of the data payload
 */
type DataResponse<T> = MessageResponse & {
  data: T;
};

export default DataResponse;
