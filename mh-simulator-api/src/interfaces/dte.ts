export interface DTERequest {
  customer: string;
  customerEmail: string;
  customerAddress: string;
  customerDui: string;
  customerPhone: string;
  customerNit: string;
  payMethod: string;
}

export interface DTEResponse extends DTERequest {
  num_control: string;
  seal: string;
}

