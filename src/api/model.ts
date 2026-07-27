export namespace Request {
  export interface GET {
    "/health": {};
  }

  export interface POST {
    "/login": {
      clientName?: string;
      loginId: string;
      password: string;
    };
  }

  export interface PUT {
  }

  export interface DELETE {
  }
}

export namespace Response {
  export interface GET {
    "/health": {
      status: "ok";
      timestamp: string;
    };
  }

  export interface POST {
    "/login": {
      token: string;
    };
  }

  export interface PUT {
  }

  export interface DELETE {
  }
}