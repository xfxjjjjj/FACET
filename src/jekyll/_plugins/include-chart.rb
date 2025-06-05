module Jekyll
    module Tags
        class IncludeChartTag < Liquid::Tag
            def initialize(tag_name, text, tokens)
                super
                params = text.split("!")
                @chart_name = params[0]
                @chart_x = params[1]
                @chart_y = params[2].strip
            end

            def render(context)
                return p <<HERE
<div class="middle-graph">
    <canvas id="#{@chart_name}" style="border: 2px;"></canvas>
</div>
HERE
              end
        end
    end
end

Liquid::Template.register_tag("include_chart", Jekyll::Tags::IncludeChartTag)
