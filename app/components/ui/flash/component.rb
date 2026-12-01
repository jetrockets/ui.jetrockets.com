class Ui::Flash::Component < ApplicationComponent
  DISMISS_AFTER = 5000
  SHOW_DELAY = 250

  def initialize(dismissible: true)
    super
    @dismissible = dismissible
  end

  private

  def data_attrs
    attrs = {}
    attrs[:data] = {
      controller: "flash",
      action: "turbo:morph@window->flash#connect",
      # Always delayed, also when not dismissible: the live region has to reach the
      # accessibility tree empty, with the message following, or it is not announced.
      flash_show_delay_value: SHOW_DELAY
    }

    attrs[:data][:flash_dismiss_after_value] = DISMISS_AFTER if @dismissible

    attrs
  end

  def tailwind_classes_for(flash_type)
    {
      notice: "bg-info text-white",
      success: "bg-info text-white",
      alert: "bg-destructive text-white",
      error: "bg-destructive text-white"
    }.stringify_keys[flash_type.to_s] || flash_type.to_s
  end
end
